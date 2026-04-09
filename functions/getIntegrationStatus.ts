import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const integrations = {
      google_calendar: {
        connected: false,
        email: null
      },
      calendly: {
        connected: user.calendly_connected || false,
        email: user.calendly_email || null
      },
      outlook: {
        connected: user.outlook_connected || false,
        email: user.outlook_email || null
      },
      deepgram: {
        connected: user.deepgram_connected || false
      },
      twilio: {
        connected: user.twilio_connected || false,
        phone_number: user.twilio_phone_number || null
      },
      elevenlabs: {
        connected: user.elevenlabs_connected || false
      },
      openai: {
        connected: user.openai_connected || false
      }
    };

    // Check Google Calendar connection via connector
    try {
      const googleToken = await base44.asServiceRole.connectors.getAccessToken('googlecalendar');
      if (googleToken) {
        const calRes = await fetch('https://www.googleapis.com/calendar/v3/users/me', {
          headers: {
            'Authorization': `Bearer ${googleToken}`
          }
        });
        if (calRes.ok) {
          integrations.google_calendar.connected = true;
          const calData = await calRes.json();
          integrations.google_calendar.email = calData.id;
        }
      }
    } catch (err) {
      console.error('Error checking Google Calendar:', err);
    }

    return Response.json({
      success: true,
      integrations
    });
  } catch (error) {
    console.error('Error getting integration status:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});