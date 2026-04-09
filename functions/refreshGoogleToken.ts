import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    await base44.auth.me();

    const { subAccountId } = await req.json();

    const subAccounts = await base44.asServiceRole.entities.SubAccount.filter({ id: subAccountId });
    const subAccount = subAccounts[0];

    if (!subAccount?.integrations?.google_calendar?.refresh_token) {
      return Response.json({ error: 'No refresh token found' }, { status: 400 });
    }

    const clientId = Deno.env.get('GOOGLE_OAUTH_CLIENT_ID');
    const clientSecret = Deno.env.get('GOOGLE_OAUTH_CLIENT_SECRET');

    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: subAccount.integrations.google_calendar.refresh_token,
        grant_type: 'refresh_token'
      })
    });

    if (!tokenResponse.ok) {
      return Response.json({ error: 'Failed to refresh token' }, { status: 500 });
    }

    const tokens = await tokenResponse.json();

    const updatedIntegrations = {
      ...subAccount.integrations,
      google_calendar: {
        ...subAccount.integrations.google_calendar,
        access_token: tokens.access_token,
        token_expiry: new Date(Date.now() + tokens.expires_in * 1000).toISOString()
      }
    };

    await base44.asServiceRole.entities.SubAccount.update(subAccountId, {
      integrations: updatedIntegrations
    });

    return Response.json({ success: true, access_token: tokens.access_token });
  } catch (error) {
    console.error('[refreshGoogleToken] Error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});