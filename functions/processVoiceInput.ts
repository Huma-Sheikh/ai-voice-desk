import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import OpenAI from 'npm:openai';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Parse query parameters and form data
    const url = new URL(req.url);
    const conversationId = url.searchParams.get('conversationId');
    const agentId = url.searchParams.get('agentId');

    const formData = await req.formData();
    const speechResult = formData.get('SpeechResult');
    const callSid = formData.get('CallSid');

    console.log('Voice input received:', { conversationId, agentId, speechResult });

    if (!conversationId || !agentId || !speechResult) {
      return new Response(
        `<?xml version="1.0" encoding="UTF-8"?>
          <Response>
            <Say>I didn't catch that. Please try again.</Say>
            <Hangup/>
          </Response>`,
        { 
          status: 200,
          headers: { 'Content-Type': 'text/xml' }
        }
      );
    }

    // Get agent and conversation
    const agent = await base44.asServiceRole.entities.AIAgent.get(agentId);
    const conversation = await base44.asServiceRole.entities.Conversation.get(conversationId);

    // Add user message to conversation
    const updatedMessages = [
      ...(conversation.messages || []),
      {
        role: 'user',
        content: speechResult,
        timestamp: new Date().toISOString()
      }
    ];

    // Initialize OpenAI
    const user = await base44.auth.me();
    const openaiApiKey = user?.openai_api_key || Deno.env.get('OPENAI_API_KEY');
    
    if (!openaiApiKey) {
      throw new Error('OpenAI API key not configured');
    }

    const openai = new OpenAI({ apiKey: openaiApiKey });

    // Build conversation history for LLM
    const systemPrompt = agent.system_prompt || `You are ${agent.name}, ${agent.role}. Be ${agent.tone} and helpful.`;
    
    const messages = [
      { role: 'system', content: systemPrompt },
      ...updatedMessages
        .filter(m => m.role !== 'system')
        .map(m => ({ role: m.role, content: m.content }))
    ];

    // Get AI response
    const completion = await openai.chat.completions.create({
      model: agent.llm_model || 'gpt-4o-mini',
      messages: messages,
      temperature: 0.7,
      max_tokens: 150
    });

    const aiResponse = completion.choices[0].message.content;

    // Add AI response to conversation
    updatedMessages.push({
      role: 'agent',
      content: aiResponse,
      timestamp: new Date().toISOString()
    });

    // Determine outcome/sentiment for A/B test tracking
    let outcome = null;
    const lowerResponse = aiResponse.toLowerCase();
    const lowerInput = speechResult.toLowerCase();
    
    if (lowerResponse.includes('book') || lowerResponse.includes('appointment') || lowerInput.includes('book')) {
      outcome = 'appointment_booked';
    } else if (lowerResponse.includes('email') || lowerResponse.includes('contact')) {
      outcome = 'lead_captured';
    }

    // Update conversation
    await base44.asServiceRole.entities.Conversation.update(conversationId, {
      messages: updatedMessages,
      outcome: outcome || conversation.outcome
    });

    // Update A/B test results if this conversation is part of a test
    if (conversation.metadata?.ab_test && outcome) {
      const testId = conversation.metadata.ab_test.test_id;
      const variant = conversation.metadata.ab_test.variant;
      
      try {
        const test = await base44.asServiceRole.entities.ABTest.get(testId);
        if (test && test.status === 'running') {
          const resultsKey = variant === 'a' ? 'results_a' : 'results_b';
          const currentResults = test[resultsKey] || { total_calls: 0, conversions: 0 };
          
          const updates = { ...currentResults };
          if (outcome === 'appointment_booked') {
            updates.appointments_booked = (updates.appointments_booked || 0) + 1;
            updates.conversions = (updates.conversions || 0) + 1;
          } else if (outcome === 'lead_captured') {
            updates.leads_captured = (updates.leads_captured || 0) + 1;
            updates.conversions = (updates.conversions || 0) + 1;
          }
          
          await base44.asServiceRole.entities.ABTest.update(testId, {
            [resultsKey]: updates
          });
        }
      } catch (e) {
        console.error('Failed to update A/B test results:', e);
      }
    }

    console.log('AI response generated:', aiResponse);

    // Return TwiML with AI response
    const voiceAttribute = agent.voice_provider === 'elevenlabs' && agent.voice_id 
      ? `voice="Polly.Joanna"` 
      : `voice="alice"`;

    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?>
        <Response>
          <Say ${voiceAttribute}>${aiResponse}</Say>
          <Gather input="speech" action="${Deno.env.get('BASE_URL') || req.headers.get('host')}/api/functions/processVoiceInput?conversationId=${conversationId}&agentId=${agentId}" timeout="5" speechTimeout="auto">
            <Say ${voiceAttribute}>Is there anything else I can help you with?</Say>
          </Gather>
          <Say ${voiceAttribute}>Thank you for calling. Goodbye!</Say>
          <Hangup/>
        </Response>`,
      { 
        status: 200,
        headers: { 'Content-Type': 'text/xml' }
      }
    );

  } catch (error) {
    console.error('Error processing voice input:', error);
    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?>
        <Response>
          <Say>I'm having trouble processing that. Please try calling back.</Say>
          <Hangup/>
        </Response>`,
      { 
        status: 200,
        headers: { 'Content-Type': 'text/xml' }
      }
    );
  }
});