import { createClient } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  console.log('=== INCOMING TWILIO CALL ===');
  
  const errorTwiml = (message) => `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna">${message}</Say>
  <Hangup/>
</Response>`;
  
  try {
    // Parse Twilio form data
    const body = await req.text();
    const params = new URLSearchParams(body);
    const callerPhone = params.get('From');
    const toPhone = params.get('To');
    const callSid = params.get('CallSid');
    
    console.log('Call details:', { callerPhone, toPhone, callSid });

    if (!callerPhone || !toPhone) {
      console.log('❌ Missing caller or recipient phone');
      return new Response(errorTwiml('Missing call information'), {
        status: 200,
        headers: { 'Content-Type': 'application/xml' }
      });
    }

    console.log('Looking for agent with phone:', toPhone);

    // Create Base44 client - use bypass mode for webhooks
    const base44 = createClient({
      appId: Deno.env.get('BASE44_APP_ID'),
      bypassAuth: true
    });

    // Find agent by phone number
    const agents = await base44.entities.AIAgent.filter({ phone_number: toPhone });
    console.log('Found agents:', agents.length);
    
    if (agents.length === 0) {
      console.log('No agent found for', toPhone);
      return new Response(errorTwiml('No agent configured for this number'), {
        status: 200,
        headers: { 'Content-Type': 'application/xml' }
      });
    }

    const agent = agents[0];
    console.log('Found agent:', agent.name);

    if (!agent.inbound_enabled) {
      return new Response(errorTwiml('This agent is not accepting calls'), {
        status: 200,
        headers: { 'Content-Type': 'application/xml' }
      });
    }

    // Create conversation
    const conversation = await base44.entities.Conversation.create({
      agent_id: agent.id,
      caller_phone: callerPhone,
      call_id: callSid,
      status: 'active',
      messages: [],
      transcript: ''
    });

    console.log('Created conversation:', conversation.id);

    // Build callback URL
    const url = new URL(req.url);
    const baseUrl = `${url.protocol}//${url.host}`;
    const callbackUrl = `${baseUrl}/api/functions/handleVoiceCallback?conversationId=${conversation.id}&agentId=${agent.id}`;
    
    // Escape XML special characters in greeting
    const greeting = (agent.greeting || 'Hello, thank you for calling. How can I help you today?')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
    
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna">${greeting}</Say>
  <Gather method="POST" action="${callbackUrl}" timeout="5" speechTimeout="auto" input="speech">
    <Say voice="Polly.Joanna">Please speak now.</Say>
  </Gather>
  <Say voice="Polly.Joanna">I didn't hear you. Goodbye.</Say>
  <Hangup/>
</Response>`;

    console.log('✅ Returning TwiML with callback:', callbackUrl);
    return new Response(twiml, {
      status: 200,
      headers: { 'Content-Type': 'application/xml' }
    });

  } catch (error) {
    console.error('❌ CRITICAL ERROR:', error.message);
    console.error('❌ Stack:', error.stack);
    
    return new Response(errorTwiml(`Technical error: ${error.message}`), {
      status: 200,
      headers: { 'Content-Type': 'application/xml' }
    });
  }
});