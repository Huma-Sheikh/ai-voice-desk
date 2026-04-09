import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { account_sid, auth_token, phone_number, subAccountId } = body;

    if (!account_sid || !auth_token) {
      return Response.json({ error: 'Account SID and Auth Token are required' }, { status: 400 });
    }

    if (!subAccountId) {
      return Response.json({ error: 'Sub-account ID is required' }, { status: 400 });
    }

    // Test the credentials
    const authHeader = `Basic ${btoa(`${account_sid}:${auth_token}`)}`;
    const testRes = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${account_sid}.json`, {
      method: 'GET',
      headers: {
        'Authorization': authHeader,
        'Accept': 'application/json'
      }
    });

    if (!testRes.ok) {
      const errorText = await testRes.text();
      console.error('Twilio API error:', testRes.status, errorText);
      const errorMsg = testRes.status === 403 
        ? 'Invalid Account SID or Auth Token (403 Forbidden - check your credentials)'
        : testRes.status === 401
        ? 'Invalid Twilio credentials (Authentication failed)'
        : `Twilio API error: ${testRes.status}`;
      return Response.json({ error: errorMsg, details: errorText }, { status: 400 });
    }

    const accountData = await testRes.json();

    // Save connection to sub-account
    const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
    const subAccount = subAccounts[0];

    if (!subAccount) {
      return Response.json({ error: 'Sub-account not found' }, { status: 404 });
    }

    const updatedIntegrations = {
      ...(subAccount.integrations || {}),
      twilio: {
        account_sid,
        auth_token
      }
    };

    await base44.entities.SubAccount.update(subAccountId, {
      integrations: updatedIntegrations
    });

    return Response.json({
      success: true,
      message: `Twilio connected successfully. Account: ${accountData.friendly_name}`
    });
  } catch (error) {
    console.error('Error validating Twilio key:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});