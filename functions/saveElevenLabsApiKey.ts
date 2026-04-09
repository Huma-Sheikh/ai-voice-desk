import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { api_key } = await req.json();
    
    if (!api_key) {
      return Response.json({ error: 'API key is required' }, { status: 400 });
    }
    
    // Test the API key by making a request to ElevenLabs
    const testResponse = await fetch('https://api.elevenlabs.io/v1/voices', {
      headers: {
        'xi-api-key': api_key
      }
    });
    
    if (!testResponse.ok) {
      const errorText = await testResponse.text();
      console.error('ElevenLabs API validation failed:', testResponse.status, errorText);
      return Response.json({ 
        error: 'Invalid ElevenLabs API key',
        details: `Status ${testResponse.status}: ${errorText}` 
      }, { status: 400 });
    }
    
    // Save to user metadata
    await base44.auth.updateMe({
      elevenlabs_api_key: api_key
    });
    
    return Response.json({ 
      success: true, 
      message: 'ElevenLabs connected successfully' 
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});