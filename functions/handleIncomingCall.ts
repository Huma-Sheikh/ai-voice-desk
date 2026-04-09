import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Parse Twilio webhook data
    const formData = await req.formData();
    const From = formData.get('From');
    const CallSid = formData.get('CallSid');
    const To = formData.get('To');

    console.log('Incoming call:', { From, CallSid, To });

    // Find which AI agent is assigned to this phone number
    const agents = await base44.asServiceRole.entities.AIAgent.filter({ 
      phone_number: To,
      status: 'active',
      inbound_enabled: true
    });

    if (!agents || agents.length === 0) {
      console.log('No active agent found for number:', To);
      return new Response(
        `<?xml version="1.0" encoding="UTF-8"?>
          <Response>
            <Say>Sorry, this number is not configured. Please contact support.</Say>
            <Hangup/>
          </Response>`,
        { 
          status: 200,
          headers: { 'Content-Type': 'text/xml' }
        }
      );
    }

    let agent = agents[0];
    
    // Check for active A/B tests that include this agent
    const abTests = await base44.asServiceRole.entities.ABTest.filter({
      status: 'running'
    });
    
    let selectedVariant = null;
    let activeTest = null;
    
    for (const test of abTests) {
      if (test.agent_a_id === agent.id || test.agent_b_id === agent.id) {
        activeTest = test;
        
        // Determine which variant to use based on traffic split
        const random = Math.random() * 100;
        if (random < test.traffic_split) {
          // Route to variant B
          selectedVariant = 'b';
          if (test.agent_b_id !== agent.id) {
            const variantAgent = await base44.asServiceRole.entities.AIAgent.get(test.agent_b_id);
            if (variantAgent && variantAgent.status === 'active') {
              agent = variantAgent;
              console.log('A/B Test: Routing to variant B:', agent.name);
            }
          }
        } else {
          // Route to variant A (control)
          selectedVariant = 'a';
          if (test.agent_a_id !== agent.id) {
            const controlAgent = await base44.asServiceRole.entities.AIAgent.get(test.agent_a_id);
            if (controlAgent && controlAgent.status === 'active') {
              agent = controlAgent;
              console.log('A/B Test: Routing to variant A:', agent.name);
            }
          }
        }
        
        // Update test call count
        const resultsKey = selectedVariant === 'a' ? 'results_a' : 'results_b';
        const currentResults = test[resultsKey] || { total_calls: 0 };
        await base44.asServiceRole.entities.ABTest.update(test.id, {
          [resultsKey]: {
            ...currentResults,
            total_calls: (currentResults.total_calls || 0) + 1
          }
        });
        
        break; // Only apply the first matching test
      }
    }
    console.log('Agent found:', agent.name);

    // Check if agent is within working hours
    const now = new Date();
    const currentDay = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][now.getDay()];
    const currentTime = now.toTimeString().slice(0, 5); // HH:MM format

    const isWorkingDay = agent.working_days?.includes(currentDay);
    const isWorkingHours = currentTime >= agent.working_hours_start && currentTime <= agent.working_hours_end;

    console.log('Working hours check:', { currentDay, currentTime, isWorkingDay, isWorkingHours });

    if (!isWorkingDay || !isWorkingHours) {
      // After hours behavior
      if (agent.after_hours_behavior === 'reject') {
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?>
            <Response>
              <Say>Our office is currently closed. Please call back during business hours.</Say>
              <Hangup/>
            </Response>`,
          { 
            status: 200,
            headers: { 'Content-Type': 'text/xml' }
          }
        );
      } else if (agent.after_hours_behavior === 'message') {
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?>
            <Response>
              <Say>Thank you for calling. Our office is currently closed. Please leave a message after the tone.</Say>
              <Record maxLength="120" />
              <Hangup/>
            </Response>`,
          { 
            status: 200,
            headers: { 'Content-Type': 'text/xml' }
          }
        );
      }
    }

    // Create a new conversation record
    const conversation = await base44.asServiceRole.entities.Conversation.create({
      agent_id: agent.id,
      sub_account_id: agent.sub_account_id,
      call_id: CallSid,
      caller_phone: From,
      status: 'active',
      messages: [{
        role: 'system',
        content: `Call initiated from ${From}`,
        timestamp: new Date().toISOString()
      }],
      metadata: {
        agent_config: {
          name: agent.name,
          greeting: agent.greeting,
          system_prompt: agent.system_prompt,
          language: agent.language,
          voice_provider: agent.voice_provider,
          voice_id: agent.voice_id,
          voice_speed: agent.voice_speed,
          llm_model: agent.llm_model,
          tone: agent.tone
        },
        ab_test: activeTest ? {
          test_id: activeTest.id,
          test_name: activeTest.name,
          variant: selectedVariant
        } : null
      }
    });

    console.log('Conversation created:', conversation.id);

    // Use the greeting message from agent configuration
    const greeting = agent.greeting || "Hello, thank you for calling. How may I help you today?";
    
    // Determine voice to use
    const voiceAttribute = agent.voice_provider === 'elevenlabs' && agent.voice_id 
      ? `voice="Polly.Joanna"` 
      : `voice="alice"`;
    
    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?>
        <Response>
          <Say ${voiceAttribute}>${greeting}</Say>
          <Gather input="speech" action="${Deno.env.get('BASE_URL') || req.headers.get('host')}/api/functions/processVoiceInput?conversationId=${conversation.id}&agentId=${agent.id}" timeout="5" speechTimeout="auto">
            <Say ${voiceAttribute}>I'm listening.</Say>
          </Gather>
          <Hangup/>
        </Response>`,
      { 
        status: 200,
        headers: { 'Content-Type': 'text/xml' }
      }
    );

  } catch (error) {
    console.error('Error handling incoming call:', error);
    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?>
        <Response>
          <Say>We're experiencing technical difficulties. Please try again later.</Say>
          <Hangup/>
        </Response>`,
      { 
        status: 200,
        headers: { 'Content-Type': 'text/xml' }
      }
    );
  }
});