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
      return Response.json({ error: 'subAccountId is required' }, { status: 400 });
    }

    const clientId = Deno.env.get('GOOGLE_OAUTH_CLIENT_ID');
    const clientSecret = Deno.env.get('GOOGLE_OAUTH_CLIENT_SECRET');

    if (!clientId || !clientSecret) {
      return Response.json({ error: 'Google OAuth not configured' }, { status: 500 });
    }

    const redirectUri = 'https://kallee.io/api/functions/handleGoogleOAuthCallback';

    const state = btoa(JSON.stringify({ subAccountId, userId: user.id }));

    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', clientId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events');
    authUrl.searchParams.set('access_type', 'offline');
    authUrl.searchParams.set('prompt', 'consent');
    authUrl.searchParams.set('state', state);

    console.log('[DEBUG] redirect_uri:', redirectUri);
    console.log('[DEBUG] client_id:', clientId);
    console.log('[DEBUG] Full auth URL:', authUrl.toString());

    return Response.json({ authUrl: authUrl.toString(), debug: { redirectUri, clientId } });
  } catch (error) {
    console.error('[initiateGoogleOAuth] Error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});