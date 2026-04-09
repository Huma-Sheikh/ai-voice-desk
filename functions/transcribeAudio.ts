import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { audioUrl, provider = 'openai', subAccountId } = await req.json();

    if (!audioUrl) {
      return Response.json({ error: 'Audio URL is required' }, { status: 400 });
    }

    if (!subAccountId) {
      return Response.json({ error: 'subAccountId is required' }, { status: 400 });
    }

    console.log(`Transcribing audio using ${provider}...`);

    // Get sub-account integrations
    const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
    const subAccount = subAccounts[0];

    if (!subAccount) {
      return Response.json({ error: 'Sub-account not found' }, { status: 404 });
    }

    // Get API keys from sub-account
    const userApiKey = provider === 'deepgram' 
      ? subAccount.integrations?.deepgram?.api_key 
      : subAccount.integrations?.openai?.api_key;
    
    if (!userApiKey) {
      return Response.json({ 
        error: `${provider === 'deepgram' ? 'Deepgram' : 'OpenAI'} API key not configured. Please connect it in Integrations.` 
      }, { status: 400 });
    }

    // Fetch the audio file
    const audioResponse = await fetch(audioUrl);
    if (!audioResponse.ok) {
      throw new Error('Failed to fetch audio file');
    }
    const audioBlob = await audioResponse.blob();

    let transcription = '';

    if (provider === 'deepgram') {
      // Deepgram STT
      const deepgramResponse = await fetch('https://api.deepgram.com/v1/listen', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${userApiKey}`,
          'Content-Type': 'audio/mpeg',
        },
        body: audioBlob,
      });

      if (!deepgramResponse.ok) {
        const errorText = await deepgramResponse.text();
        console.error('Deepgram error:', errorText);
        throw new Error(`Deepgram API error: ${errorText}`);
      }

      const deepgramData = await deepgramResponse.json();
      transcription = deepgramData.results?.channels?.[0]?.alternatives?.[0]?.transcript || '';
      
    } else {
      // OpenAI Whisper STT
      const formData = new FormData();
      formData.append('file', audioBlob, 'audio.mp3');
      formData.append('model', 'whisper-1');

      const whisperResponse = await fetch('https://api.openai.com/v1/audio/transcriptions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${userApiKey}`,
        },
        body: formData,
      });

      if (!whisperResponse.ok) {
        const errorText = await whisperResponse.text();
        console.error('OpenAI Whisper error:', errorText);
        throw new Error(`OpenAI Whisper API error: ${errorText}`);
      }

      const whisperData = await whisperResponse.json();
      transcription = whisperData.text || '';
    }

    console.log('Transcription result:', transcription);

    return Response.json({ transcription });
  } catch (error) {
    console.error('Error in transcribeAudio function:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});