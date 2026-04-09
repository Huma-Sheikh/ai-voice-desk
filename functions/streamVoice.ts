/**
 * Real-time Voice Streaming Handler (WebSocket)
 * Handles bidirectional audio streaming for live conversations
 */
export default async function streamVoice(request, context) {
  const { base44 } = context;
  const { conversationId, agentId } = request.query;

  // WebSocket handler
  if (request.isWebSocket) {
    const ws = request.websocket;
    
    let agent = null;
    let conversation = null;
    let audioBuffer = [];
    let isProcessing = false;

    ws.on('open', async () => {
      console.log('WebSocket connection opened');
      
      // Load agent and conversation
      agent = await base44.asServiceRole.entities.AIAgent.get(agentId);
      conversation = await base44.asServiceRole.entities.Conversation.get(conversationId);
    });

    ws.on('message', async (message) => {
      try {
        const data = JSON.parse(message);

        // Handle different message types from Twilio
        if (data.event === 'media') {
          // Accumulate audio chunks
          audioBuffer.push(data.media.payload);

          // Process when we have enough audio (or after silence detection)
          if (!isProcessing && audioBuffer.length > 20) {
            isProcessing = true;
            await processAudioChunk(audioBuffer, agent, conversation, ws, base44);
            audioBuffer = [];
            isProcessing = false;
          }
        } else if (data.event === 'start') {
          console.log('Stream started:', data.start);
        } else if (data.event === 'stop') {
          console.log('Stream stopped');
          await finalizeConversation(conversation, base44);
        }
      } catch (error) {
        console.error('Error processing message:', error);
      }
    });

    ws.on('close', async () => {
      console.log('WebSocket connection closed');
      if (conversation) {
        await finalizeConversation(conversation, base44);
      }
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });

    return { statusCode: 101 }; // WebSocket upgrade
  }

  return { statusCode: 400, body: { error: 'WebSocket connection required' } };
}

async function processAudioChunk(audioBuffer, agent, conversation, ws, base44) {
  try {
    // Step 1: Convert audio buffer to text (STT)
    const audioData = Buffer.concat(audioBuffer.map(chunk => Buffer.from(chunk, 'base64')));
    const transcription = await speechToText(audioData, agent);

    if (!transcription || transcription.trim().length === 0) {
      return; // No speech detected
    }

    // Step 2: Add user message to conversation
    const userMessage = {
      role: 'user',
      content: transcription,
      timestamp: new Date().toISOString()
    };

    conversation.messages.push(userMessage);
    await base44.asServiceRole.entities.Conversation.update(conversation.id, {
      messages: conversation.messages
    });

    // Step 3: Get AI response with full conversation context
    const aiResponse = await getAIResponse(conversation, agent, base44);

    // Step 4: Add AI message to conversation
    const agentMessage = {
      role: 'agent',
      content: aiResponse,
      timestamp: new Date().toISOString()
    };

    conversation.messages.push(agentMessage);
    await base44.asServiceRole.entities.Conversation.update(conversation.id, {
      messages: conversation.messages
    });

    // Step 5: Convert AI response to speech (TTS)
    const audioResponse = await textToSpeech(aiResponse, agent);

    // Step 6: Stream audio back to caller
    ws.send(JSON.stringify({
      event: 'media',
      media: {
        payload: audioResponse.toString('base64')
      }
    }));

  } catch (error) {
    console.error('Error processing audio chunk:', error);
  }
}

async function speechToText(audioData, agent) {
  // Use OpenAI Whisper for STT (or ElevenLabs if they support it)
  // This is a placeholder - you'll need to implement actual API calls
  try {
    // TODO: Implement actual STT API call
    // For now, return placeholder
    return "Sample transcription";
  } catch (error) {
    console.error('STT error:', error);
    return null;
  }
}

async function textToSpeech(text, agent) {
  // Use configured voice provider (ElevenLabs or OpenAI)
  try {
    if (agent.voice_provider === 'elevenlabs') {
      // TODO: Implement ElevenLabs TTS with all voice settings
      // stability, style_exaggeration, similarity_boost, voice_speed, etc.
    } else {
      // TODO: Implement OpenAI TTS
    }
    
    // Return audio buffer
    return Buffer.from('placeholder_audio');
  } catch (error) {
    console.error('TTS error:', error);
    return null;
  }
}

async function getAIResponse(conversation, agent, base44) {
  try {
    // Build conversation history for context
    const conversationHistory = conversation.messages
      .filter(m => m.role !== 'system')
      .map(m => `${m.role === 'user' ? 'Caller' : 'Agent'}: ${m.content}`)
      .join('\n');

    // Build system prompt with agent configuration
    const systemPrompt = agent.system_prompt || `
You are ${agent.name}, a ${agent.tone} AI voice assistant.
Your role: ${agent.role}

Business Rules:
${agent.rules.join('\n')}

Conversation Guidelines:
- Be ${agent.tone} and helpful
- Keep responses concise and natural for voice conversation
- Ask clarifying questions when needed
- Follow the business rules strictly

Conversation History:
${conversationHistory}

Respond naturally to the caller's last message.`;

    // Call LLM with tools if agent has calendar or other integrations
    const tools = [];
    
    if (agent.calendar_integration !== 'none') {
      tools.push({
        name: 'check_availability',
        description: 'Check calendar availability for appointments',
        parameters: {
          type: 'object',
          properties: {
            date: { type: 'string', description: 'Date to check (YYYY-MM-DD)' },
            time: { type: 'string', description: 'Preferred time' }
          }
        }
      });
      
      tools.push({
        name: 'book_appointment',
        description: 'Book an appointment in the calendar',
        parameters: {
          type: 'object',
          properties: {
            date: { type: 'string' },
            time: { type: 'string' },
            duration: { type: 'number', description: 'Duration in minutes' },
            caller_name: { type: 'string' },
            caller_phone: { type: 'string' }
          }
        }
      });
    }

    const response = await base44.integrations.Core.InvokeLLM({
      prompt: systemPrompt,
      response_json_schema: tools.length > 0 ? {
        type: 'object',
        properties: {
          response: { type: 'string', description: 'Natural language response' },
          action: { 
            type: 'object',
            properties: {
              tool: { type: 'string' },
              parameters: { type: 'object' }
            }
          }
        }
      } : null
    });

    // If response includes a tool call, execute it
    if (response.action && response.action.tool) {
      await executeToolCall(response.action, agent, conversation, base44);
    }

    return response.response || response;

  } catch (error) {
    console.error('Error getting AI response:', error);
    return "I apologize, I'm having trouble processing that. Could you please repeat?";
  }
}

async function executeToolCall(action, agent, conversation, base44) {
  try {
    if (action.tool === 'book_appointment') {
      // Call calendar booking function
      await base44.asServiceRole.functions.bookCalendarAppointment({
        agent_id: agent.id,
        conversation_id: conversation.id,
        ...action.parameters
      });
    } else if (action.tool === 'check_availability') {
      // Call availability check function
      return await base44.asServiceRole.functions.checkCalendarAvailability({
        agent_id: agent.id,
        ...action.parameters
      });
    }
  } catch (error) {
    console.error('Error executing tool call:', error);
  }
}

async function finalizeConversation(conversation, base44) {
  try {
    // Generate full transcript
    const transcript = conversation.messages
      .filter(m => m.role !== 'system')
      .map(m => `[${new Date(m.timestamp).toLocaleTimeString()}] ${m.role === 'user' ? 'Caller' : 'Agent'}: ${m.content}`)
      .join('\n');

    // Calculate duration
    const startTime = new Date(conversation.messages[0].timestamp);
    const endTime = new Date();
    const duration = Math.floor((endTime - startTime) / 1000);

    // Update conversation
    await base44.asServiceRole.entities.Conversation.update(conversation.id, {
      status: 'completed',
      transcript,
      duration
    });

  } catch (error) {
    console.error('Error finalizing conversation:', error);
  }
}