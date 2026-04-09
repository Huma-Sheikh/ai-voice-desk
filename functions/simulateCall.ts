import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    console.log('User object in simulateCall:', user);

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { agentId, audioData, conversationContext } = await req.json();

    if (!agentId || !audioData) {
      return Response.json({ error: 'Agent ID and audio data are required' }, { status: 400 });
    }

    // Fetch agent configuration
    const agents = await base44.asServiceRole.entities.AIAgent.filter({ id: agentId });
    const agent = agents[0];

    if (!agent) {
      return Response.json({ error: 'Agent not found' }, { status: 404 });
    }

    // Get sub-account for integrations
    const subAccounts = await base44.entities.SubAccount.filter({ id: agent.sub_account_id });
    const subAccount = subAccounts[0];

    if (!subAccount) {
      return Response.json({ error: 'Sub-account not found' }, { status: 404 });
    }

    // Step 1: Convert audio and upload to get a proper URL
    console.log('Processing audio...');
    const audioBuffer = Uint8Array.from(atob(audioData), c => c.charCodeAt(0));
    const audioBlob = new Blob([audioBuffer], { type: 'audio/mpeg' });
    const audioFile = new File([audioBlob], 'audio.mp3', { type: 'audio/mpeg' });

    const { file_url } = await base44.integrations.Core.UploadFile({ file: audioFile });
    console.log('Audio uploaded:', file_url);

    // Step 2: Transcribe using dedicated STT service
    console.log('Transcribing audio...');
    const sttProvider = agent.speech_recognition === 'faster' ? 'deepgram' : 'openai';
    const transcriptionResult = await base44.functions.invoke('transcribeAudio', {
      audioUrl: file_url,
      provider: sttProvider,
      subAccountId: agent.sub_account_id
    });
    const transcription = transcriptionResult.data.transcription;

    console.log('Transcription:', transcription);

    // Handle empty transcription
    if (!transcription || transcription.trim().length === 0) {
      return Response.json({
        transcription: '',
        agentResponse: '',
        audioUrl: null
      });
    }

    // Step 3: Generate AI response using LLM
    const systemPrompt = agent.system_prompt || "You are a helpful, professional AI assistant. Respond naturally and concisely.";
    const messageHistory = conversationContext.map(msg => ({ 
      role: msg.role === 'agent' ? 'assistant' : 'user', 
      content: msg.content 
    }));

    console.log('Generating AI response...');
    const agentResponse = await base44.integrations.Core.InvokeLLM({
      prompt: `System: ${systemPrompt}\n\nConversation:\n${messageHistory.map(m => `${m.role}: ${m.content}`).join('\n')}\n\nUser: ${transcription}\n\nRespond naturally and concisely as the AI agent.`,
    });

    console.log('Agent response:', agentResponse);

    // Step 4: Convert text to speech using sub-account's configured API keys
    console.log('Converting to speech...');
    let audioUrl = null;

    if (agent.voice_provider === 'elevenlabs' && agent.voice_id) {
      const elevenLabsKey = subAccount.integrations?.elevenlabs?.api_key;
      if (elevenLabsKey) {
        try {
          const ttsResponse = await fetch(
            `https://api.elevenlabs.io/v1/text-to-speech/${agent.voice_id}`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'xi-api-key': elevenLabsKey,
              },
              body: JSON.stringify({
                text: agentResponse,
                model_id: 'eleven_multilingual_v2',
                voice_settings: {
                  stability: (agent.stability || 50) / 100,
                  similarity_boost: (agent.similarity_boost || 75) / 100,
                  style: (agent.style_exaggeration || 0) / 100,
                },
              }),
            }
          );

          if (ttsResponse.ok) {
            const audioBuffer = await ttsResponse.arrayBuffer();
            const base64Audio = btoa(String.fromCharCode(...new Uint8Array(audioBuffer)));
            audioUrl = `data:audio/mpeg;base64,${base64Audio}`;
            console.log('ElevenLabs TTS audio generated successfully');
          } else {
            const errorText = await ttsResponse.text();
            console.error('ElevenLabs TTS API error:', errorText);
          }
        } catch (error) {
          console.error('ElevenLabs TTS error:', error.message);
        }
      } else {
        console.log('ElevenLabs API key not configured in sub-account integrations');
      }
    } else if (agent.voice_provider === 'openai' && agent.voice_id) {
       const openaiKey = subAccount.integrations?.openai?.api_key;
       if (openaiKey) {
         try {
           const ttsResponse = await fetch('https://api.openai.com/v1/audio/speech', {
             method: 'POST',
             headers: {
               'Authorization': `Bearer ${openaiKey}`,
               'Content-Type': 'application/json',
             },
             body: JSON.stringify({
               model: 'tts-1',
               input: agentResponse,
               voice: agent.voice_id,
               speed: (agent.voice_speed || 50) / 50,
             }),
           });

           if (ttsResponse.ok) {
             const audioBuffer = await ttsResponse.arrayBuffer();
             const base64Audio = btoa(String.fromCharCode(...new Uint8Array(audioBuffer)));
             audioUrl = `data:audio/mpeg;base64,${base64Audio}`;
             console.log('OpenAI TTS audio generated successfully');
           } else {
             const errorText = await ttsResponse.text();
             console.error('OpenAI TTS API error:', errorText);
           }
         } catch (error) {
           console.error('OpenAI TTS error:', error.message);
         }
       } else {
         console.log('OpenAI API key not configured in sub-account integrations');
       }
     } else {
       console.log('Agent not configured with voice provider');
     }

    return Response.json({
      transcription,
      agentResponse,
      audioUrl,
    });
  } catch (error) {
    console.error('Error in simulateCall function:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});