import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { api_key, subAccountId } = await req.json();

    if (!api_key) {
      return Response.json({ success: false, error: 'API key is required' }, { status: 400 });
    }

    if (!subAccountId) {
      return Response.json({ success: false, error: 'Sub-account ID is required' }, { status: 400 });
    }

    // Test the API key by making a simple request
    const testResponse = await fetch('https://api.openai.com/v1/models', {
      headers: {
        'Authorization': `Bearer ${api_key}`,
      },
    });

    if (testResponse.ok) {
      // Save connection to sub-account
      const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
      const subAccount = subAccounts[0];

      if (!subAccount) {
        return Response.json({ success: false, error: 'Sub-account not found' }, { status: 404 });
      }

      const updatedIntegrations = {
        ...(subAccount.integrations || {}),
        openai: { api_key }
      };

      await base44.entities.SubAccount.update(subAccountId, {
        integrations: updatedIntegrations
      });

      return Response.json({ success: true });
    } else {
      const error = await testResponse.text();
      return Response.json({ success: false, error: 'Invalid API key or connection failed' });
    }
  } catch (error) {
    console.error('Validation error:', error);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
});