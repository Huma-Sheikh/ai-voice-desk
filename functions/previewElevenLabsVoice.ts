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

    // Use the voices endpoint to get the preview audio directly (free)
    const response = await fetch(`https://api.elevenlabs.io/v1/voices/${voice_id}`, {
      method: 'GET',
      headers: {
        'xi-api-key': apiKey
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      return Response.json({ 
        error: `Failed to fetch voice preview: ${errorText}` 
      }, { status: 400 });
    }

    const voiceData = await response.json();

    // Check if there's a preview_url in the voice data
    if (!voiceData.preview_url) {
      return Response.json({ 
        error: 'This voice does not have a preview available' 
      }, { status: 400 });
    }

    // Fetch the preview audio
    const audioResponse = await fetch(voiceData.preview_url);

    if (!audioResponse.ok) {
      return Response.json({ 
        error: 'Failed to download voice preview' 
      }, { status: 400 });
    }
    
    // Convert audio to base64
    const audioBuffer = await audioResponse.arrayBuffer();
    const bytes = new Uint8Array(audioBuffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const base64Audio = btoa(binary);
    
    return Response.json({
      success: true,
      audio_base64: base64Audio,
      content_type: 'audio/mpeg'
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});