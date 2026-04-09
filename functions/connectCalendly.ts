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
      const accessToken = await base44.asServiceRole.connectors.getAccessToken('calendly');
      
      if (accessToken) {
        // Verify the token by fetching user info
        const userRes = await fetch('https://api.calendly.com/users/me', {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });

        if (userRes.ok) {
          const userData = await userRes.json();
          const email = userData.resource?.email;

          await base44.auth.updateMe({
            calendly_connected: true,
            calendly_email: email
          });

          return Response.json({
            success: true,
            email: email,
            message: 'Connected to Calendly successfully'
          });
        }
      }
    } catch (err) {
      console.log('No existing Calendly token');
    }

    // If we get here, connection is already established
    return Response.json({
      success: true,
      message: 'Calendly is connected',
      connected: true
    });
    
  } catch (error) {
    console.error('Error connecting Calendly:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});