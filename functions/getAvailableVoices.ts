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

    // Get sub-account to check integrations
    const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
    const subAccount = subAccounts[0];

    if (!subAccount) {
      return Response.json({ error: 'Sub-account not found' }, { status: 404 });
    }

    // Get imported voices from VoiceLibrary for this sub-account
    const importedVoices = await base44.entities.VoiceLibrary.filter({ sub_account_id: subAccountId });

    // Get ElevenLabs voices if connected for THIS sub-account
    let elevenLabsVoices = [];
    const elevenLabsApiKey = subAccount.integrations?.elevenlabs?.api_key;
    
    if (elevenLabsApiKey) {
      try {
        const response = await fetch('https://api.elevenlabs.io/v1/voices', {
          headers: {
            'xi-api-key': elevenLabsApiKey
          }
        });

        if (response.ok) {
          const data = await response.json();
          elevenLabsVoices = data.voices.map(v => ({
            voice_id: v.voice_id,
            name: v.name,
            provider: 'elevenlabs',
            category: v.category || 'premade',
            labels: v.labels || {}
          }));
        }
      } catch (error) {
        console.error('Failed to fetch ElevenLabs voices:', error);
      }
    }

    // OpenAI voices - seulement si connecté pour CE sub-account
    let openaiVoices = [];
    const openaiApiKey = subAccount.integrations?.openai?.api_key;
    
    if (openaiApiKey) {
      openaiVoices = [
        { voice_id: 'alloy', name: 'Alloy', provider: 'openai', description: 'Neutral' },
        { voice_id: 'echo', name: 'Echo', provider: 'openai', description: 'Male' },
        { voice_id: 'fable', name: 'Fable', provider: 'openai', description: 'Male British' },
        { voice_id: 'onyx', name: 'Onyx', provider: 'openai', description: 'Male Deep' },
        { voice_id: 'nova', name: 'Nova', provider: 'openai', description: 'Female' },
        { voice_id: 'shimmer', name: 'Shimmer', provider: 'openai', description: 'Female Soft' }
      ];
    }

    return Response.json({ 
      success: true,
      voices: {
        imported: importedVoices,
        elevenlabs: elevenLabsVoices,
        openai: openaiVoices
      }
    });

  } catch (error) {
    console.error('Error getting available voices:', error);
    return Response.json({ 
      error: error.message || 'Failed to get voices' 
    }, { status: 500 });
  }
});