import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { subAccountId } = await req.json();
    
    if (!subAccountId) {
      return Response.json({ error: 'Sub-account ID required' }, { status: 400 });
    }

    const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
    const subAccount = subAccounts[0];

    if (!subAccount || !subAccount.integrations?.twilio) {
      return Response.json({ numbers: [] }, { status: 200 });
    }

    const accountSid = subAccount.integrations.twilio.account_sid;
    const authToken = subAccount.integrations.twilio.auth_token;
    const auth = btoa(`${accountSid}:${authToken}`);

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/IncomingPhoneNumbers.json`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    if (!response.ok) {
      console.error('Twilio API error:', await response.text());
      return Response.json({ error: 'Failed to fetch Twilio numbers' }, { status: 400 });
    }

    const data = await response.json();
    const numbers = data.incoming_phone_numbers.map(num => ({
      sid: num.sid,
      phone_number: num.phone_number,
      friendly_name: num.friendly_name,
      location: num.friendly_name,
      type: 'Mobile',
      status: 'Active',
      sms_capable: num.capabilities?.sms || false,
      call_count: 0
    }));

    return Response.json({ numbers });
  } catch (error) {
    console.error('Error in getTwilioNumbers:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});