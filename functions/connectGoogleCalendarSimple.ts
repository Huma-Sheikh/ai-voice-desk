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

    // Use Base44 app connector - get access token
    const accessToken = await base44.asServiceRole.connectors.getAccessToken('googlecalendar');
    
    if (!accessToken) {
      return Response.json({ error: 'Google Calendar connector not authorized' }, { status: 500 });
    }

    // Fetch user's calendars
    const calendarsRes = await fetch('https://www.googleapis.com/calendar/v3/users/me/calendarList', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!calendarsRes.ok) {
      const errorText = await calendarsRes.text();
      console.error('Calendar fetch error:', errorText);
      return Response.json({ error: 'Failed to fetch calendars' }, { status: 500 });
    }

    const calendarsData = await calendarsRes.json();
    const primaryCalendar = calendarsData.items?.find(cal => cal.primary);

    // Update sub-account with Google Calendar connection
    const subAccounts = await base44.asServiceRole.entities.SubAccount.filter({ id: subAccountId });
    if (subAccounts.length > 0) {
      const subAccount = subAccounts[0];
      const updatedIntegrations = {
        ...(subAccount.integrations || {}),
        google_calendar: {
          connected: true,
          connected_at: new Date().toISOString(),
          email: primaryCalendar?.id,
          primary_calendar_id: primaryCalendar?.id,
          calendars: calendarsData.items || []
        }
      };
      
      await base44.asServiceRole.entities.SubAccount.update(subAccountId, {
        integrations: updatedIntegrations
      });
    }

    return Response.json({ 
      success: true,
      message: 'Google Calendar connecté avec succès',
      email: primaryCalendar?.id,
      calendars: calendarsData.items || []
    });
  } catch (error) {
    console.error('[connectGoogleCalendarSimple] Error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});