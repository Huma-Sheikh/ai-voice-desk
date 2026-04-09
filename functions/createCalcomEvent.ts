import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, startTime, endTime, date, eventType } = await req.json();

    const subAccountId = localStorage?.getItem?.('currentSubAccountId') || req.headers.get('x-sub-account-id');
    
    if (!subAccountId) {
      return Response.json({ error: 'No sub-account ID provided' }, { status: 400 });
    }

    const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
    const subAccount = subAccounts[0];

    if (!subAccount?.integrations?.calcom?.api_key) {
      return Response.json({ error: 'Cal.com not connected' }, { status: 400 });
    }

    const apiKey = subAccount.integrations.calcom.api_key;

    // Cal.com API to create booking
    const startDateTime = `${date}T${startTime}:00`;
    const endDateTime = `${date}T${endTime}:00`;

    const response = await fetch('https://api.cal.com/v1/bookings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        title,
        start: startDateTime,
        end: endDateTime,
        eventTypeId: eventType || 'default'
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Cal.com API error:', errorText);
      return Response.json({ 
        success: false, 
        error: 'Failed to create Cal.com event' 
      }, { status: 500 });
    }

    const booking = await response.json();

    return Response.json({ 
      success: true, 
      booking_id: booking.id 
    });

  } catch (error) {
    console.error('Error creating Cal.com event:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});