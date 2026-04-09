/**
 * Check Calendar Availability
 * Checks available time slots in Google Calendar or Calendly
 */
export default async function checkCalendarAvailability(request, context) {
  const { base44 } = context;
  const { agent_id, date, time_preference } = request.body;

  try {
    const agent = await base44.asServiceRole.entities.AIAgent.get(agent_id);
    
    if (!agent || agent.calendar_integration === 'none') {
      return {
        statusCode: 400,
        body: { error: 'Calendar integration not configured' }
      };
    }

    let availableSlots;

    if (agent.calendar_integration === 'google') {
      availableSlots = await checkGoogleCalendar(agent, date, base44);
    } else if (agent.calendar_integration === 'calendly') {
      availableSlots = await checkCalendly(agent, date, base44);
    }

    return {
      statusCode: 200,
      body: {
        success: true,
        date,
        available_slots: availableSlots
      }
    };

  } catch (error) {
    console.error('Error checking availability:', error);
    return {
      statusCode: 500,
      body: { error: 'Failed to check availability' }
    };
  }
}

async function checkGoogleCalendar(agent, date, base44) {
  try {
    const accessToken = await base44.asServiceRole.connectors.getAccessToken('googlecalendar');
    
    if (!accessToken) {
      throw new Error('Google Calendar not connected');
    }

    // Get events for the specified date
    const startOfDay = new Date(`${date}T00:00:00Z`);
    const endOfDay = new Date(`${date}T23:59:59Z`);

    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?` +
      `timeMin=${startOfDay.toISOString()}&` +
      `timeMax=${endOfDay.toISOString()}&` +
      `singleEvents=true&` +
      `orderBy=startTime`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to fetch events');
    }

    // Extract busy times
    const busyTimes = data.items.map(event => ({
      start: new Date(event.start.dateTime || event.start.date),
      end: new Date(event.end.dateTime || event.end.date)
    }));

    // Generate available slots (9 AM to 6 PM, 30-minute intervals)
    const availableSlots = [];
    const workStart = new Date(`${date}T09:00:00`);
    const workEnd = new Date(`${date}T18:00:00`);
    
    let currentSlot = new Date(workStart);
    
    while (currentSlot < workEnd) {
      const slotEnd = new Date(currentSlot.getTime() + 30 * 60000);
      
      // Check if this slot overlaps with any busy time
      const isAvailable = !busyTimes.some(busy => 
        (currentSlot >= busy.start && currentSlot < busy.end) ||
        (slotEnd > busy.start && slotEnd <= busy.end)
      );

      if (isAvailable) {
        availableSlots.push({
          time: currentSlot.toTimeString().slice(0, 5), // HH:MM format
          timestamp: currentSlot.toISOString()
        });
      }

      currentSlot = slotEnd;
    }

    return availableSlots;

  } catch (error) {
    console.error('Google Calendar availability error:', error);
    return [];
  }
}

async function checkCalendly(agent, date, base44) {
  try {
    const calendlyConfig = agent.calendar_config || {};
    const apiToken = calendlyConfig.api_token;

    if (!apiToken) {
      throw new Error('Calendly API token not configured');
    }

    // Fetch Calendly availability
    // This requires the user's Calendly event type URI
    const eventTypeUri = calendlyConfig.event_type_uri;

    if (!eventTypeUri) {
      throw new Error('Calendly event type not configured');
    }

    const response = await fetch(
      `https://api.calendly.com/event_type_available_times?event_type=${eventTypeUri}&start_time=${date}T00:00:00Z&end_time=${date}T23:59:59Z`,
      {
        headers: {
          'Authorization': `Bearer ${apiToken}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error('Failed to fetch Calendly availability');
    }

    // Format available times
    return data.collection.map(slot => ({
      time: new Date(slot.start_time).toTimeString().slice(0, 5),
      timestamp: slot.start_time
    }));

  } catch (error) {
    console.error('Calendly availability error:', error);
    return [];
  }
}