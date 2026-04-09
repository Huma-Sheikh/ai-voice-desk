import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const { event_id } = body;

    if (!event_id) {
      return Response.json({ error: 'Missing event_id' }, { status: 400 });
    }

    // Delete event from CalendarEvent entity
    await base44.asServiceRole.entities.CalendarEvent.delete(event_id);

    return Response.json({ 
      success: true, 
      message: 'Event deleted successfully' 
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});