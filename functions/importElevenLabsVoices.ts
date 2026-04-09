import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { subAccountId } = await req.json();
    
    if (!subAccountId) {
      return Response.json({ error: 'subAccountId is required' }, { status: 400 });
    }

    // Get sub-account integrations
    const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
    const subAccount = subAccounts[0];

    if (!subAccount) {
      return Response.json({ error: 'Sub-account not found' }, { status: 404 });
    }

    const apiKey = subAccount.integrations?.elevenlabs?.api_key;
    
    if (!apiKey) {
      return Response.json({ 
        error: 'ElevenLabs not connected. Please connect first.' 
      }, { status: 400 });
    }
    
    // Fetch voices from ElevenLabs
    const response = await fetch('https://api.elevenlabs.io/v1/voices', {
      headers: {
        'xi-api-key': apiKey
      }
    });
    
    if (!response.ok) {
      return Response.json({ 
        error: 'Failed to fetch voices from ElevenLabs' 
      }, { status: 400 });
    }
    
    const data = await response.json();
    const voices = data.voices || [];
    
    // Import each voice to VoiceLibrary
    const imported = [];
    for (const voice of voices) {
      try {
        // Check if voice already exists for this sub-account
        const existing = await base44.entities.VoiceLibrary.filter({
          voice_id: voice.voice_id,
          provider: 'elevenlabs',
          sub_account_id: subAccountId
        });
        
        if (existing.length === 0) {
          const voiceData = {
            name: voice.name,
            provider: 'elevenlabs',
            voice_id: voice.voice_id,
            gender: voice.labels?.gender || 'neutral',
            accent: voice.labels?.accent || '',
            language: voice.labels?.language || 'English',
            description: voice.labels?.description || voice.description || '',
            is_custom: voice.category === 'cloned' || voice.category === 'professional',
            sample_audio_url: voice.preview_url || '',
            tags: voice.labels?.use_case ? [voice.labels.use_case] : [],
            sub_account_id: subAccountId
          };
          
          await base44.entities.VoiceLibrary.create(voiceData);
          imported.push(voice.name);
        }
      } catch (err) {
        console.error(`Failed to import voice ${voice.name}:`, err);
      }
    }
    
    return Response.json({ 
      success: true, 
      imported: imported.length,
      total: voices.length,
      message: `Imported ${imported.length} new voices from ElevenLabs`
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});