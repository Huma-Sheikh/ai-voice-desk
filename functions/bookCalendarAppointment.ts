/**
 * Book Calendar Appointment
 * Handles booking appointments in Google Calendar or Calendly
 */
export default async function bookCalendarAppointment(request, context) {
  const { base44 } = context;
  const { agent_id, conversation_id, date, time, duration, caller_name, caller_phone } = request.body;

  try {
    // Get agent configuration
    const agent = await base44.asServiceRole.entities.AIAgent.get(agent_id);
    
    if (!agent || agent.calendar_integration === 'none') {
      return {
        statusCode: 400,
        body: { error: 'Calendar integration not configured' }
      };
    }

    let appointmentResult;

    if (agent.calendar_integration === 'google') {
      // Book with Google Calendar
      appointmentResult = await bookGoogleCalendar(agent, {
        date,
        time,
        duration: duration || 30,
        caller_name,
        caller_phone
      }, base44);

    } else if (agent.calendar_integration === 'calendly') {
      // Book with Calendly
      appointmentResult = await bookCalendly(agent, {
        date,
        time,
        duration: duration || 30,
        caller_name,
        caller_phone
      }, base44);
    }

    if (appointmentResult.success) {
      // Create appointment record in database
      await base44.asServiceRole.entities.Appointment.create({
        agent_id,
        conversation_id,
        customer_name: caller_name,
        customer_phone: caller_phone,
        appointment_date: `${date}T${time}`,
        duration,
        status: 'scheduled',
        external_id: appointmentResult.event_id,
        calendar_provider: agent.calendar_integration
      });

      return {
        statusCode: 200,
        body: {
          success: true,
          message: 'Appointment booked successfully',
          appointment: appointmentResult
        }
      };
    } else {
      return {
        statusCode: 400,
        body: {
          success: false,
          error: appointmentResult.error
        }
      };
    }

  } catch (error) {
    console.error('Error booking appointment:', error);
    return {
      statusCode: 500,
      body: { error: 'Failed to book appointment' }
    };
  }
}

async function bookGoogleCalendar(agent, appointmentData, base44) {
  try {
    // Get access token from Google Calendar connector
    const accessToken = await base44.asServiceRole.connectors.getAccessToken('googlecalendar');
    
    if (!accessToken) {
      return { success: false, error: 'Google Calendar not connected' };
    }

    // Create event using Google Calendar API
    const eventStart = new Date(`${appointmentData.date}T${appointmentData.time}`);
    const eventEnd = new Date(eventStart.getTime() + appointmentData.duration * 60000);

    const event = {
      summary: `Appointment with ${appointmentData.caller_name}`,
      description: `Phone: ${appointmentData.caller_phone}`,
      start: {
        dateTime: eventStart.toISOString(),
        timeZone: 'UTC'
      },
      end: {
        dateTime: eventEnd.toISOString(),
        timeZone: 'UTC'
      },
      attendees: [
        { email: appointmentData.caller_phone + '@sms.twilio.com' }
      ]
    };

    const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(event)
    });

    const result = await response.json();

    if (response.ok) {
      return {
        success: true,
        event_id: result.id,
        event_link: result.htmlLink
      };
    } else {
      return {
        success: false,
        error: result.error?.message || 'Failed to create event'
      };
    }

  } catch (error) {
    console.error('Google Calendar booking error:', error);
    return { success: false, error: error.message };
  }
}

async function bookCalendly(agent, appointmentData, base44) {
  try {
    // Calendly API implementation
    // Note: Calendly works differently - you typically redirect users to their booking page
    // For API access, you need Calendly's API token
    
    const calendlyConfig = agent.calendar_config || {};
    const apiToken = calendlyConfig.api_token;

    if (!apiToken) {
      return { success: false, error: 'Calendly API token not configured' };
    }

    // This is a simplified implementation
    // In reality, Calendly's API requires scheduling through their invitee creation endpoint
    
    return {
      success: false,
      error: 'Calendly integration requires user to select available slot from their page'
    };

  } catch (error) {
    console.error('Calendly booking error:', error);
    return { success: false, error: error.message };
  }
}