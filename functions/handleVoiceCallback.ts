import { createClient } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  console.log('=== VOICE CALLBACK TRIGGERED ===');
  
  const errorTwiml = (message) => `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna">${message}</Say>
  <Hangup/>
</Response>`;
  
  try {
    // Create Base44 client - use bypass mode for webhooks
    const base44 = createClient({
      appId: Deno.env.get('BASE44_APP_ID'),
      bypassAuth: true
    });
    
    // Get conversationId and agentId from query parameters
    const url = new URL(req.url);
    const conversationId = url.searchParams.get('conversationId');
    const agentId = url.searchParams.get('agentId');
    
    // Parse Twilio form data
    const body = await req.text();
    const params = new URLSearchParams(body);
    const speechResult = params.get('SpeechResult');

    console.log('Parameters:', { conversationId, agentId, speechResult });

    if (!conversationId || !agentId) {
      console.error('Missing conversationId or agentId');
      return new Response(errorTwiml('Missing parameters'), {
        status: 200,
        headers: { 'Content-Type': 'application/xml' }
      });
    }

    if (!speechResult) {
      console.log('No speech detected, waiting for input');
      const baseUrl = `${url.protocol}//${url.host}`;
      const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Gather method="POST" action="${baseUrl}/api/functions/handleVoiceCallback?conversationId=${conversationId}&agentId=${agentId}" timeout="5" speechTimeout="auto" input="speech">
    <Say voice="Polly.Joanna">I didn't catch that. Please speak after the beep.</Say>
  </Gather>
</Response>`;
      return new Response(twiml, {
        status: 200,
        headers: { 'Content-Type': 'application/xml' }
      });
    }

    // Fetch conversation
    const conversations = await base44.entities.Conversation.filter({ id: conversationId });
    const conversation = conversations[0];

    if (!conversation) {
      return new Response(errorTwiml('Conversation not found'), { 
        status: 200,
        headers: { 'Content-Type': 'application/xml' }
      });
    }

    // Fetch agent
    const agents = await base44.entities.AIAgent.filter({ id: agentId });
    const agent = agents[0];

    if (!agent) {
      return new Response(errorTwiml('Agent not found'), { 
        status: 200,
        headers: { 'Content-Type': 'application/xml' }
      });
    }

    // Add user message to conversation
    const updatedMessages = [
      ...conversation.messages,
      {
        role: 'user',
        content: speechResult,
        timestamp: new Date().toISOString()
      }
    ];

    // Generate AI response using LLM
    console.log('Generating AI response for:', speechResult);
    const systemPrompt = agent.system_prompt || 'You are a helpful, professional AI assistant. Respond naturally and concisely.';
    
    const agentResponse = await base44.integrations.Core.InvokeLLM({
      prompt: `System: ${systemPrompt}\n\nConversation:\n${updatedMessages.map(m => `${m.role}: ${m.content}`).join('\n')}\n\nRespond naturally and concisely to the user's last message.`
    });

    console.log('✅ AI Response:', agentResponse);

    // Add agent response to conversation
    updatedMessages.push({
      role: 'agent',
      content: agentResponse,
      timestamp: new Date().toISOString()
    });

    // Update conversation
    await base44.entities.Conversation.update(conversationId, {
      messages: updatedMessages,
      transcript: updatedMessages.map(m => `${m.role}: ${m.content}`).join('\n')
    });

    // Build TwiML response
    const baseUrl = `${url.protocol}//${url.host}`;
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna">${agentResponse}</Say>
  <Gather method="POST" action="${baseUrl}/api/functions/handleVoiceCallback?conversationId=${conversationId}&agentId=${agentId}" timeout="5" speechTimeout="auto" input="speech">
  </Gather>
</Response>`;

    console.log('✅ Returning TwiML');
    return new Response(twiml, {
      status: 200,
      headers: { 'Content-Type': 'application/xml' }
    });
  } catch (error) {
    console.error('❌ ERROR in handleVoiceCallback:', error);
    console.error('❌ Stack:', error.stack);
    
    return new Response(errorTwiml(`Error: ${error.message}`), {
      status: 200,
      headers: { 'Content-Type': 'application/xml' }
    });
  }
});