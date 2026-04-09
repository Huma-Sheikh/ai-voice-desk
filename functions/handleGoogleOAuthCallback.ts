Deno.serve(async (req) => {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const error = url.searchParams.get('error');

  if (error) {
    return new Response(`
      <html>
        <body>
          <h1>Connexion annulée</h1>
          <p>Vous pouvez fermer cette fenêtre.</p>
          <script>window.close();</script>
        </body>
      </html>
    `, { headers: { 'Content-Type': 'text/html' } });
  }

  if (!code || !state) {
    return new Response(`
      <html>
        <body>
          <h1>Erreur de paramètres</h1>
          <p>Code ou state manquant</p>
        </body>
      </html>
    `, { headers: { 'Content-Type': 'text/html' } });
  }

  try {
    const { subAccountId, userId } = JSON.parse(atob(state));

    const clientId = Deno.env.get('GOOGLE_OAUTH_CLIENT_ID');
    const clientSecret = Deno.env.get('GOOGLE_OAUTH_CLIENT_SECRET');
    const redirectUri = 'https://kallee.io/api/functions/handleGoogleOAuthCallback';
    
    console.log('[DEBUG handleCallback] redirect_uri:', redirectUri);
    console.log('[DEBUG handleCallback] client_id:', clientId);

    // Exchange code for tokens
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      })
    });

    if (!tokenResponse.ok) {
      const errorData = await tokenResponse.text();
      return new Response(`
        <html>
          <body>
            <h1>Erreur d'échange de token</h1>
            <pre>${errorData}</pre>
          </body>
        </html>
      `, { headers: { 'Content-Type': 'text/html' } });
    }

    const tokens = await tokenResponse.json();

    // Get user's calendar info
    const calendarRes = await fetch('https://www.googleapis.com/calendar/v3/users/me/calendarList', {
      headers: { 'Authorization': `Bearer ${tokens.access_token}` }
    });

    const calendars = await calendarRes.json();
    const primaryCalendar = calendars.items?.find(cal => cal.primary);

    // Return tokens to frontend for saving
    const tokenData = btoa(JSON.stringify({
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expires_in: tokens.expires_in,
      email: primaryCalendar?.id,
      primary_calendar_id: primaryCalendar?.id,
      subAccountId
    }));

    return new Response(`
      <html>
        <head>
          <script>
            console.log('[POPUP] window.opener exists:', !!window.opener);
            console.log('[POPUP] Attempting postMessage with data');
            if (window.opener) {
              window.opener.postMessage({ 
                type: 'google_calendar_tokens', 
                data: '${tokenData}'
              }, '*');
              console.log('[POPUP] postMessage sent');
            } else {
              console.error('[POPUP] window.opener is null!');
            }
            setTimeout(() => {
              window.close();
            }, 5000);
          </script>
        </head>
        <body>
          <h1>✓ Connexion Google Calendar réussie !</h1>
          <p>Vous pouvez fermer cette fenêtre.</p>
        </body>
      </html>
    `, { 
      status: 200,
      headers: { 'Content-Type': 'text/html' } 
    });
  } catch (error) {
    return new Response(`
      <html>
        <body>
          <h1>Erreur</h1>
          <pre>${error.message}</pre>
        </body>
      </html>
    `, { headers: { 'Content-Type': 'text/html' } });
  }
});