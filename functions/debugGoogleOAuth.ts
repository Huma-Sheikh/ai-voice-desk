import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const clientId = Deno.env.get('GOOGLE_OAUTH_CLIENT_ID');
    const clientSecret = Deno.env.get('GOOGLE_OAUTH_CLIENT_SECRET');
    const appId = Deno.env.get('BASE44_APP_ID');
    const redirectUri = `https://${appId}.base44.app/api/functions/handleGoogleOAuthCallback`;

    return Response.json({
      clientId: clientId ? `${clientId.substring(0, 20)}...` : 'NOT SET',
      clientSecretSet: !!clientSecret,
      appId: appId,
      redirectUri: redirectUri,
      message: 'Copiez ce redirectUri EXACTEMENT dans Google Cloud Console'
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});