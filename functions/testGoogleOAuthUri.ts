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

    const redirectUri = `https://kallee.io/api/functions/handleGoogleOAuthCallback`;

    return Response.json({
      message: "Vérifiez que cette URI EXACTE est dans Google Cloud Console",
      redirect_uri: redirectUri,
      client_id: clientId,
      client_secret_set: !!clientSecret,
      instructions: [
        "1. Allez sur https://console.cloud.google.com/apis/credentials",
        "2. Cliquez sur votre OAuth 2.0 Client ID",
        "3. Dans 'URIs de redirection autorisés', vérifiez que vous avez EXACTEMENT:",
        redirectUri,
        "4. Pas de / à la fin, pas de différence majuscule/minuscule",
        "5. Sauvegardez et attendez 1-2 minutes"
      ]
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});