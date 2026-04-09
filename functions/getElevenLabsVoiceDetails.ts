import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { voice_id, subAccountId } = await req.json();
    
    if (!voice_id) {
      return Response.json({ error: 'Voice ID is required' }, { status: 400 });
    }
    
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
        error: 'ElevenLabs not connected. Please connect your API key in the Integrations page.' 
      }, { status: 400 });
    }

    // Fetch voice details from ElevenLabs
    const response = await fetch(`https://api.elevenlabs.io/v1/voices/${voice_id}`, {
      method: 'GET',
      headers: {
        'xi-api-key': apiKey
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      return Response.json({ 
        error: `Failed to fetch voice details: ${errorText}` 
      }, { status: 400 });
    }

    const voiceData = await response.json();

    return Response.json({
      success: true,
      voice: {
        voice_id: voiceData.voice_id,
        name: voiceData.name,
        description: voiceData.description || '',
        accent: voiceData.labels?.accent || 'American',
        gender: voiceData.labels?.gender || 'neutral',
        category: voiceData.category || '',
        preview_url: voiceData.preview_url || ''
      }
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});