import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const { event_id, title, date, start_time, end_time, type, customer_name, color, status } = body;

    if (!event_id) {
      return Response.json({ error: 'Missing event_id' }, { status: 400 });
    }

    // Update event in CalendarEvent entity
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (date !== undefined) updateData.date = date;
    if (start_time !== undefined) updateData.start_time = start_time;
    if (end_time !== undefined) updateData.end_time = end_time;
    if (type !== undefined) updateData.type = type;
    if (customer_name !== undefined) updateData.customer_name = customer_name;
    if (color !== undefined) updateData.color = color;
    if (status !== undefined) updateData.status = status;

    await base44.asServiceRole.entities.CalendarEvent.update(event_id, updateData);

    return Response.json({ 
      success: true, 
      message: 'Event updated successfully' 
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});