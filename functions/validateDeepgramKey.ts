import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { api_key, subAccountId } = body;

    if (!api_key) {
      return Response.json({ error: 'API key is required' }, { status: 400 });
    }

    if (!subAccountId) {
      return Response.json({ error: 'Sub-account ID is required' }, { status: 400 });
    }

    // Test the API key by fetching projects
    const testRes = await fetch('https://api.deepgram.com/v1/projects', {
      method: 'GET',
      headers: {
        'Authorization': `Token ${api_key}`,
        'Content-Type': 'application/json'
      }
    });

    if (!testRes.ok) {
      const errorText = await testRes.text();
      console.error('Deepgram API error:', testRes.status, errorText);
      const errorMsg = testRes.status === 401 
        ? 'Invalid Deepgram API key - check your credentials at https://console.deepgram.com'
        : testRes.status === 404
        ? 'Deepgram API endpoint not found - check your API key format'
        : `Deepgram API error: ${testRes.status}`;
      return Response.json({ error: errorMsg }, { status: 400 });
    }

    // Save connection to sub-account
    const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
    const subAccount = subAccounts[0];

    if (!subAccount) {
      return Response.json({ error: 'Sub-account not found' }, { status: 404 });
    }

    const updatedIntegrations = {
      ...(subAccount.integrations || {}),
      deepgram: { api_key }
    };

    await base44.entities.SubAccount.update(subAccountId, {
      integrations: updatedIntegrations
    });

    return Response.json({
      success: true,
      message: 'Deepgram connected successfully'
    });
  } catch (error) {
    console.error('Error validating Deepgram key:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});