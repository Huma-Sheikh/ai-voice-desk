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

    const accessToken = await base44.asServiceRole.connectors.getAccessToken('calendly');
    
    if (!accessToken) {
      return Response.json({ error: 'Calendly not connected' }, { status: 401 });
    }

    // Get current user from Calendly
    const userRes = await fetch('https://api.calendly.com/users/me', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (!userRes.ok) {
      return Response.json({ error: 'Failed to fetch Calendly user' }, { status: 400 });
    }

    const userData = await userRes.json();
    const userUri = userData.resource?.uri;

    if (!userUri) {
      return Response.json({ error: 'Could not get user URI from Calendly' }, { status: 400 });
    }

    // Parse date and time
    const startDateTime = new Date(`${date}T${startTime}:00`);
    const endDateTime = new Date(`${date}T${endTime}:00`);

    // Create event in Calendly
    const eventRes = await fetch('https://api.calendly.com/scheduled_events', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        event_type: userUri,
        start_time: startDateTime.toISOString(),
        end_time: endDateTime.toISOString()
      })
    });

    if (!eventRes.ok) {
      const error = await eventRes.text();
      return Response.json({ error: `Failed to create event: ${error}` }, { status: 400 });
    }

    const event = await eventRes.json();

    return Response.json({
      success: true,
      event_id: event.resource?.id,
      message: 'Event created in Calendly'
    });
  } catch (error) {
    console.error('Error creating Calendly event:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});