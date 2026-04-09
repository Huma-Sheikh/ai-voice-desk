import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { subAccountId } = await req.json();

    if (!subAccountId) {
      return Response.json({ success: false, error: 'subAccountId is required' }, { status: 400 });
    }

    // Get access token from Base44 connector (already authorized)
    const accessToken = await base44.asServiceRole.connectors.getAccessToken('googlecalendar');

    if (!accessToken) {
      return Response.json({ success: false, error: 'Google Calendar not authorized. Please authorize in Base44 dashboard.' }, { status: 400 });
    }

    // Get user's calendar info
    const calendarRes = await fetch('https://www.googleapis.com/calendar/v3/users/me/calendarList', {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });

    if (!calendarRes.ok) {
      const errorText = await calendarRes.text();
      return Response.json({ success: false, error: 'Failed to fetch calendars: ' + errorText }, { status: 400 });
    }

    const calendars = await calendarRes.json();
    const primaryCalendar = calendars.items?.find(cal => cal.primary);

    // Save connection to sub-account
    const subAccounts = await base44.asServiceRole.entities.SubAccount.filter({ id: subAccountId });
    const subAccount = subAccounts[0];

    if (!subAccount) {
      return Response.json({ success: false, error: 'Sub-account not found' }, { status: 404 });
    }

    const updatedIntegrations = {
      ...(subAccount.integrations || {}),
      google_calendar: {
        connected: true,
        connected_at: new Date().toISOString(),
        email: primaryCalendar?.id || user.email,
        primary_calendar_id: primaryCalendar?.id,
        using_connector: true
      }
    };

    await base44.asServiceRole.entities.SubAccount.update(subAccountId, {
      integrations: updatedIntegrations
    });

    return Response.json({ 
      success: true, 
      email: primaryCalendar?.id || user.email,
      calendar_id: primaryCalendar?.id
    });
  } catch (error) {
    console.error('Error connecting Google Calendar:', error);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
});