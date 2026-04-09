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

    // Test the API key
    const testRes = await fetch('https://api.elevenlabs.io/v1/user', {
      method: 'GET',
      headers: {
        'xi-api-key': api_key,
        'Content-Type': 'application/json'
      }
    });

    if (!testRes.ok) {
      const errorText = await testRes.text();
      console.error('ElevenLabs API error:', testRes.status, errorText);
      const errorMsg = testRes.status === 401 
        ? 'Invalid ElevenLabs API key - check your credentials at https://elevenlabs.io/app/settings/api-keys'
        : `ElevenLabs API error: ${testRes.status}`;
      return Response.json({ error: errorMsg }, { status: 400 });
    }

    const userData = await testRes.json();

    // Save connection to sub-account
    const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
    const subAccount = subAccounts[0];

    if (!subAccount) {
      return Response.json({ error: 'Sub-account not found' }, { status: 404 });
    }

    const updatedIntegrations = {
      ...(subAccount.integrations || {}),
      elevenlabs: { api_key }
    };

    await base44.entities.SubAccount.update(subAccountId, {
      integrations: updatedIntegrations
    });

    return Response.json({
      success: true,
      message: 'ElevenLabs connected successfully',
      subscription: userData.subscription?.tier
    });
  } catch (error) {
    console.error('Error validating ElevenLabs key:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});