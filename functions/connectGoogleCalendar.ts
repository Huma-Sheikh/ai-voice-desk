import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    console.log('[connectGoogleCalendar] Starting Google Calendar connection...');
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      console.error('[connectGoogleCalendar] User not authenticated');
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { subAccountId } = await req.json();
    
    if (!subAccountId) {
      return Response.json({ error: 'subAccountId is required' }, { status: 400 });
    }

    console.log('[connectGoogleCalendar] Getting access token for user:', user.email);
    
    // Get the access token for Google Calendar
    const accessToken = await base44.asServiceRole.connectors.getAccessToken('googlecalendar');
    
    if (!accessToken) {
      return Response.json({ 
        error: 'Google Calendar not authorized. Please contact admin to authorize the app connector.' 
      }, { status: 400 });
    }
    
    console.log('[connectGoogleCalendar] Got access token, fetching calendar list...');

    // Call Google Calendar API to get user's calendars
    const calendarRes = await fetch('https://www.googleapis.com/calendar/v3/users/me/calendarList', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Accept': 'application/json'
      }
    });

    if (!calendarRes.ok) {
      const errorText = await calendarRes.text();
      console.error('[connectGoogleCalendar] Calendar API error:', errorText);
      return Response.json({ error: 'Failed to fetch calendars from Google' }, { status: 500 });
    }

    const calendars = await calendarRes.json();
    const primaryCalendar = calendars.items?.find(cal => cal.primary);
    const email = primaryCalendar?.id || user.email;

    console.log('[connectGoogleCalendar] Success! Found', calendars.items?.length || 0, 'calendars');

    // Save connection status to SubAccount
    const subAccounts = await base44.asServiceRole.entities.SubAccount.filter({ id: subAccountId });
    const subAccount = subAccounts[0];

    if (!subAccount) {
      return Response.json({ error: 'Sub-account not found' }, { status: 404 });
    }

    const updatedIntegrations = {
      ...(subAccount.integrations || {}),
      google_calendar: { 
        connected: true, 
        connected_at: new Date().toISOString(),
        email: email,
        primary_calendar_id: primaryCalendar?.id
      }
    };

    await base44.asServiceRole.entities.SubAccount.update(subAccountId, {
      integrations: updatedIntegrations
    });

    return Response.json({
      success: true,
      calendars: calendars.items || [],
      primaryCalendar: primaryCalendar,
      email: email,
      message: `Successfully connected to ${email}`
    });
  } catch (error) {
    console.error('[connectGoogleCalendar] Error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});