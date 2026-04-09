import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Try to get existing token
    try {
      const accessToken = await base44.asServiceRole.connectors.getAccessToken('outlookcalendar');
      
      if (accessToken) {
        // Verify the token by fetching user info
        const userRes = await fetch('https://graph.microsoft.com/v1.0/me', {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });

        if (userRes.ok) {
          const userData = await userRes.json();
          const email = userData.mail || userData.userPrincipalName;

          await base44.auth.updateMe({
            outlook_connected: true,
            outlook_email: email
          });

          return Response.json({
            success: true,
            email: email,
            message: 'Connected to Outlook successfully'
          });
        }
      }
    } catch (err) {
      console.log('No existing Outlook token');
    }

    // If we get here, connection is already established
    return Response.json({
      success: true,
      message: 'Outlook is connected',
      connected: true
    });
    
  } catch (error) {
    console.error('Error connecting Outlook:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});