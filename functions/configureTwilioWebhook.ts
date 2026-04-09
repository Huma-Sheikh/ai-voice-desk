import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  console.log('=== CONFIGURE TWILIO WEBHOOK ===');
  
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { phoneNumber, agentId, subAccountId } = await req.json();
    
    if (!phoneNumber || !agentId) {
      return Response.json({ error: 'Missing phoneNumber or agentId' }, { status: 400 });
    }

    if (!subAccountId) {
      return Response.json({ error: 'subAccountId is required' }, { status: 400 });
    }

    // Get Twilio credentials from sub-account
    const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
    const subAccount = subAccounts[0];

    if (!subAccount) {
      return Response.json({ error: 'Sub-account not found' }, { status: 404 });
    }

    const accountSid = subAccount.integrations?.twilio?.account_sid;
    const authToken = subAccount.integrations?.twilio?.auth_token;

    if (!accountSid || !authToken) {
      return Response.json({ 
        error: 'Twilio credentials not configured. Please set them in Integrations.' 
      }, { status: 400 });
    }

    console.log('Configuring webhook for:', phoneNumber);

    // Get the current app URL - use the request origin
    const url = new URL(req.url);
    const baseUrl = `${url.protocol}//${url.host}`;
    const webhookUrl = `${baseUrl}/api/functions/handleIncomingTwilioCall`;
    
    console.log('Webhook URL:', webhookUrl);

    // Find the phone number SID
    const numbersResponse = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/IncomingPhoneNumbers.json`,
      {
        headers: {
          'Authorization': 'Basic ' + btoa(`${accountSid}:${authToken}`)
        }
      }
    );

    if (!numbersResponse.ok) {
      const error = await numbersResponse.text();
      console.error('Twilio API error:', error);
      return Response.json({ error: 'Failed to fetch Twilio numbers' }, { status: 500 });
    }

    const numbersData = await numbersResponse.json();
    const number = numbersData.incoming_phone_numbers.find(
      n => n.phone_number === phoneNumber
    );

    if (!number) {
      return Response.json({ error: 'Phone number not found in your Twilio account' }, { status: 404 });
    }

    console.log('Found number SID:', number.sid);

    // Update the webhook
    const updateResponse = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/IncomingPhoneNumbers/${number.sid}.json`,
      {
        method: 'POST',
        headers: {
          'Authorization': 'Basic ' + btoa(`${accountSid}:${authToken}`),
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          VoiceUrl: webhookUrl,
          VoiceMethod: 'POST'
        }).toString()
      }
    );

    if (!updateResponse.ok) {
      const error = await updateResponse.text();
      console.error('Failed to update webhook:', error);
      return Response.json({ error: 'Failed to configure webhook' }, { status: 500 });
    }

    const updatedNumber = await updateResponse.json();
    console.log('✅ Webhook configured successfully');

    return Response.json({ 
      success: true,
      webhookUrl: updatedNumber.voice_url,
      message: 'Webhook configured successfully'
    });

  } catch (error) {
    console.error('❌ Error configuring Twilio webhook:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});