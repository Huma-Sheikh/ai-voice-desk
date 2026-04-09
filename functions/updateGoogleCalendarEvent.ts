import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { eventId, title, startTime, endTime, date, eventType } = body;

    if (!eventId || !title || !startTime || !endTime || !date) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const accessToken = await base44.asServiceRole.connectors.getAccessToken('googlecalendar');
    
    if (!accessToken) {
      return Response.json({ error: 'Google Calendar not connected' }, { status: 401 });
    }

    // Parse date and time
    const startDateTime = new Date(`${date}T${startTime}:00`);
    const endDateTime = new Date(`${date}T${endTime}:00`);

    // Update event in Google Calendar
    const eventRes = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        summary: title,
        description: eventType,
        start: {
          dateTime: startDateTime.toISOString(),
          timeZone: 'UTC'
        },
        end: {
          dateTime: endDateTime.toISOString(),
          timeZone: 'UTC'
        }
      })
    });

    if (!eventRes.ok) {
      const error = await eventRes.text();
      return Response.json({ error: `Failed to update event: ${error}` }, { status: 400 });
    }

    const event = await eventRes.json();

    return Response.json({
      success: true,
      event_id: event.id,
      message: 'Event updated in Google Calendar'
    });
  } catch (error) {
    console.error('Error updating Google Calendar event:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});