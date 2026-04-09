import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, startTime, endTime, date, eventType } = body;

    if (!title || !startTime || !endTime || !date) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const accessToken = await base44.asServiceRole.connectors.getAccessToken('googlecalendar');
    
    if (!accessToken) {
      return Response.json({ error: 'Google Calendar not connected' }, { status: 401 });
    }

    // Parse date and time
    const startDateTime = new Date(`${date}T${startTime}:00`);
    const endDateTime = new Date(`${date}T${endTime}:00`);

    // Create event in Google Calendar
    const eventRes = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        summary: title,
        start: {
          dateTime: startDateTime.toISOString(),
          timeZone: 'UTC'
        },
        end: {
          dateTime: endDateTime.toISOString(),
          timeZone: 'UTC'
        },
        description: `Event type: ${eventType || 'appointment'}`,
        conferenceData: {
          createRequest: {
            requestId: `${Date.now()}`
          }
        }
      })
    });

    if (!eventRes.ok) {
      const error = await eventRes.text();
      console.error('Google Calendar API error:', error);
      return Response.json({ error: `Failed to create event: ${eventRes.status}` }, { status: 400 });
    }

    const event = await eventRes.json();

    return Response.json({
      success: true,
      event_id: event.id,
      event_link: event.htmlLink,
      message: 'Event created successfully'
    });
  } catch (error) {
    console.error('Error creating Google Calendar event:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});