import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { callSid } = await req.json();
    
    if (!callSid) {
      return Response.json({ error: 'Missing callSid' }, { status: 400 });
    }

    const accountSid = user.twilio_account_sid;
    const authToken = user.twilio_auth_token;

    if (!accountSid || !authToken) {
      return Response.json({ error: 'Twilio not configured' }, { status: 400 });
    }

    // Get call details
    const callResponse = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Calls/${callSid}.json`,
      {
        headers: {
          'Authorization': 'Basic ' + btoa(`${accountSid}:${authToken}`)
        }
      }
    );

    if (!callResponse.ok) {
      return Response.json({ error: 'Failed to fetch call details' }, { status: 500 });
    }

    const call = await callResponse.json();

    // Get events/notifications for this call
    const eventsResponse = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Calls/${callSid}/Events.json`,
      {
        headers: {
          'Authorization': 'Basic ' + btoa(`${accountSid}:${authToken}`)
        }
      }
    );

    let events = [];
    if (eventsResponse.ok) {
      const eventsData = await eventsResponse.json();
      events = eventsData.events || [];
    }

    return Response.json({
      success: true,
      call: {
        sid: call.sid,
        from: call.from,
        to: call.to,
        status: call.status,
        direction: call.direction,
        duration: call.duration,
        startTime: call.start_time,
        endTime: call.end_time,
        price: call.price,
        answeredBy: call.answered_by
      },
      events
    });

  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});