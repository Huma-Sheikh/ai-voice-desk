/**
 * Handle Voicemail Recording
 * Processes voicemail left after hours or when call is not answered
 */
export default async function handleVoicemail(request, context) {
  const { base44 } = context;
  const { RecordingUrl, From, To, CallSid } = request.body;

  try {
    // Find the agent by phone number
    const agents = await base44.asServiceRole.entities.AIAgent.filter({ 
      phone_number: To 
    });

    if (!agents || agents.length === 0) {
      return {
        statusCode: 200,
        body: `<?xml version="1.0" encoding="UTF-8"?>
          <Response>
            <Say>Thank you for your message.</Say>
            <Hangup/>
          </Response>`,
        headers: { 'Content-Type': 'text/xml' }
      };
    }

    const agent = agents[0];

    // Create a conversation record for the voicemail
    await base44.asServiceRole.entities.Conversation.create({
      agent_id: agent.id,
      call_id: CallSid,
      caller_phone: From,
      status: 'completed',
      outcome: 'voicemail',
      recording_url: RecordingUrl,
      messages: [{
        role: 'system',
        content: 'Voicemail received',
        timestamp: new Date().toISOString(),
        audio_url: RecordingUrl
      }]
    });

    // Optionally: Send notification email to business owner
    // await base44.integrations.Core.SendEmail({
    //   to: agent.notification_email,
    //   subject: 'New Voicemail',
    //   body: `You have a new voicemail from ${From}. Listen at: ${RecordingUrl}`
    // });

    return {
      statusCode: 200,
      body: `<?xml version="1.0" encoding="UTF-8"?>
        <Response>
          <Say>Thank you for your message. We'll get back to you as soon as possible.</Say>
          <Hangup/>
        </Response>`,
      headers: { 'Content-Type': 'text/xml' }
    };

  } catch (error) {
    console.error('Error handling voicemail:', error);
    return {
      statusCode: 200,
      body: `<?xml version="1.0" encoding="UTF-8"?>
        <Response>
          <Hangup/>
        </Response>`,
      headers: { 'Content-Type': 'text/xml' }
    };
  }
}