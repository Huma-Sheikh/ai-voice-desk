import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    // Parse body first
    const body = await req.json();
    const { agentId, phoneNumber } = body;

    if (!agentId || !phoneNumber) {
      return Response.json({ 
        error: 'Missing agentId or phoneNumber' 
      }, { status: 400 });
    }

    // testCall est appelé depuis le frontend avec auth - on utilise createClientFromRequest
    const base44 = createClientFromRequest(req);

    // Get current user to retrieve Twilio credentials
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get agent
    const agent = await base44.asServiceRole.entities.AIAgent.get(agentId);
    
    if (!agent) {
      return Response.json({ error: 'Agent not found' }, { status: 404 });
    }

    // Get Twilio credentials from sub-account
    const subAccounts = await base44.entities.SubAccount.filter({ id: agent.sub_account_id });
    const subAccount = subAccounts[0];

    if (!subAccount) {
      return Response.json({ error: 'Sub-account not found' }, { status: 404 });
    }

    const twilioAccountSid = subAccount.integrations?.twilio?.account_sid;
    const twilioAuthToken = subAccount.integrations?.twilio?.auth_token;
    const fromNumber = agent.phone_number;

    if (!twilioAccountSid || !twilioAuthToken || !fromNumber) {
      return Response.json({ 
        error: 'Twilio credentials or phone number not configured' 
      }, { status: 400 });
    }

    // Make Twilio API call
    const auth = btoa(`${twilioAccountSid}:${twilioAuthToken}`);
    const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${twilioAccountSid}/Calls.json`;

    const url = new URL(req.url);
    const baseUrl = `${url.protocol}//${url.host}`;
    const callbackUrl = `${baseUrl}/api/functions/handleIncomingTwilioCall`;

    const response = await fetch(twilioUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        To: phoneNumber,
        From: fromNumber,
        Url: callbackUrl
      })
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Twilio API error:', error);
      return Response.json({ 
        error: 'Failed to initiate call: ' + error 
      }, { status: 500 });
    }

    const callData = await response.json();

    return Response.json({ 
      success: true,
      callSid: callData.sid,
      message: `Test call initiated to ${phoneNumber}`
    });

  } catch (error) {
    console.error('Error initiating test call:', error);
    return Response.json({ 
      error: error.message || 'Failed to initiate test call' 
    }, { status: 500 });
  }
});