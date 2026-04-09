import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { agentId, text } = await req.json();

    if (!agentId || !text) {
      return Response.json({ error: 'Agent ID and text are required' }, { status: 400 });
    }

    // Fetch agent configuration
    const agents = await base44.asServiceRole.entities.AIAgent.filter({ id: agentId });
    const agent = agents[0];

    if (!agent) {
      return Response.json({ error: 'Agent not found' }, { status: 404 });
    }

    if (!agent.voice_provider || !agent.voice_id) {
      return Response.json({ 
        error: 'Agent voice not configured. Please set up voice settings for this agent.' 
      }, { status: 400 });
    }

    // Get sub-account for integrations
    const subAccounts = await base44.entities.SubAccount.filter({ id: agent.sub_account_id });
    const subAccount = subAccounts[0];

    if (!subAccount) {
      return Response.json({ error: 'Sub-account not found' }, { status: 404 });
    }

    let audioUrl = null;

    if (agent.voice_provider === 'elevenlabs') {
      const elevenLabsKey = subAccount.integrations?.elevenlabs?.api_key;
      if (!elevenLabsKey) {
        return Response.json({ 
          error: 'ElevenLabs API key not configured. Please add your API key in Integrations.' 
        }, { status: 400 });
      }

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
              text,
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
          console.log('ElevenLabs greeting audio generated successfully');
        } else {
          const errorText = await ttsResponse.text();
          console.error('ElevenLabs greeting error:', errorText);
          return Response.json({ error: 'Failed to generate audio with ElevenLabs: ' + errorText }, { status: 500 });
        }
      } catch (error) {
        console.error('ElevenLabs greeting TTS error:', error.message);
        return Response.json({ error: 'ElevenLabs TTS error: ' + error.message }, { status: 500 });
      }
    } else if (agent.voice_provider === 'openai') {
      const openaiKey = subAccount.integrations?.openai?.api_key;
      if (!openaiKey) {
        return Response.json({ 
          error: 'OpenAI API key not configured. Please add your API key in Integrations.' 
        }, { status: 400 });
      }

      try {
        const ttsResponse = await fetch('https://api.openai.com/v1/audio/speech', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${openaiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'tts-1',
            input: text,
            voice: agent.voice_id,
            speed: (agent.voice_speed || 50) / 50,
          }),
        });

        if (ttsResponse.ok) {
          const audioBuffer = await ttsResponse.arrayBuffer();
          const base64Audio = btoa(String.fromCharCode(...new Uint8Array(audioBuffer)));
          audioUrl = `data:audio/mpeg;base64,${base64Audio}`;
          console.log('OpenAI greeting audio generated successfully');
        } else {
          const errorText = await ttsResponse.text();
          console.error('OpenAI greeting error:', errorText);
          return Response.json({ error: 'Failed to generate audio with OpenAI: ' + errorText }, { status: 500 });
        }
      } catch (error) {
        console.error('OpenAI greeting TTS error:', error.message);
        return Response.json({ error: 'OpenAI TTS error: ' + error.message }, { status: 500 });
      }
    } else {
      return Response.json({ 
        error: 'Unsupported voice provider. Please use ElevenLabs or OpenAI.' 
      }, { status: 400 });
    }

    return Response.json({ audioUrl });
  } catch (error) {
    console.error('Error generating voice greeting:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});