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

    const accessToken = await base44.asServiceRole.connectors.getAccessToken('outlookcalendar');
    
    if (!accessToken) {
      return Response.json({ error: 'Outlook not connected' }, { status: 401 });
    }

    // Parse date and time
    const startDateTime = new Date(`${date}T${startTime}:00`);
    const endDateTime = new Date(`${date}T${endTime}:00`);

    // Create event in Outlook
    const eventRes = await fetch('https://graph.microsoft.com/v1.0/me/events', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        subject: title,
        start: {
          dateTime: startDateTime.toISOString(),
          timeZone: 'UTC'
        },
        end: {
          dateTime: endDateTime.toISOString(),
          timeZone: 'UTC'
        },
        categories: [eventType || 'appointment']
      })
    });

    if (!eventRes.ok) {
      const error = await eventRes.text();
      return Response.json({ error: `Failed to create event: ${error}` }, { status: 400 });
    }

    const event = await eventRes.json();

    return Response.json({
      success: true,
      event_id: event.id,
      message: 'Event created in Outlook'
    });
  } catch (error) {
    console.error('Error creating Outlook event:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});