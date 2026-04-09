import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const { sub_account_id, title, date, start_time, end_time, type, customer_name, color, status } = body;

    if (!sub_account_id || !title || !date || !start_time || !end_time) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Create event in CalendarEvent entity
    const event = await base44.asServiceRole.entities.CalendarEvent.create({
      sub_account_id,
      title,
      date,
      start_time,
      end_time,
      type: type || 'appointment',
      customer_name: customer_name || '',
      color: color || 'violet',
      status: status || 'scheduled'
    });

    return Response.json({ 
      success: true, 
      id: event.id,
      message: 'Event created successfully' 
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});