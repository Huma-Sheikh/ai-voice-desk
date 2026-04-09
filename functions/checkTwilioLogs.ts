import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const accountSid = user.twilio_account_sid;
    const authToken = user.twilio_auth_token;

    if (!accountSid || !authToken) {
      return Response.json({ error: 'Twilio not configured' }, { status: 400 });
    }

    // Get recent calls
    const callsResponse = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Calls.json?PageSize=5`,
      {
        headers: {
          'Authorization': 'Basic ' + btoa(`${accountSid}:${authToken}`)
        }
      }
    );

    if (!callsResponse.ok) {
      const error = await callsResponse.text();
      return Response.json({ error: 'Failed to fetch calls', details: error }, { status: 500 });
    }

    const callsData = await callsResponse.json();
    
    // Get webhook configuration
    const numbersResponse = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/IncomingPhoneNumbers.json`,
      {
        headers: {
          'Authorization': 'Basic ' + btoa(`${accountSid}:${authToken}`)
        }
      }
    );

    const numbersData = await numbersResponse.json();

    return Response.json({
      success: true,
      recentCalls: callsData.calls.map(call => ({
        sid: call.sid,
        from: call.from,
        to: call.to,
        status: call.status,
        direction: call.direction,
        startTime: call.start_time,
        duration: call.duration
      })),
      numbers: numbersData.incoming_phone_numbers.map(num => ({
        phoneNumber: num.phone_number,
        voiceUrl: num.voice_url,
        voiceMethod: num.voice_method
      }))
    });

  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});