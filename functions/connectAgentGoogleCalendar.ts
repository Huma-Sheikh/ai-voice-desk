import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { agentId } = await req.json();

    if (!agentId) {
      return Response.json({ error: 'Agent ID is required' }, { status: 400 });
    }

    // Fetch agent to verify it exists
    const agent = await base44.entities.AIAgent.get(agentId);
    if (!agent) {
      return Response.json({ error: 'Agent not found' }, { status: 404 });
    }

    // Get Google Calendar access token using app connector
    let accessToken;
    try {
      accessToken = await base44.asServiceRole.connectors.getAccessToken('googlecalendar');
    } catch (error) {
      console.error('Failed to get Google Calendar access token:', error);
      return Response.json({ 
        error: 'Google Calendar not connected. Please authorize in integrations first.' 
      }, { status: 400 });
    }

    if (!accessToken) {
      return Response.json({ 
        error: 'Google Calendar access token not available' 
      }, { status: 400 });
    }

    // Fetch list of calendars from Google Calendar API
    const calendarsResponse = await fetch(
      'https://www.googleapis.com/calendar/v3/users/me/calendarList',
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );

    if (!calendarsResponse.ok) {
      const error = await calendarsResponse.text();
      console.error('Google Calendar API error:', error);
      return Response.json({ 
        error: 'Failed to fetch calendars from Google' 
      }, { status: 400 });
    }

    const calendarsData = await calendarsResponse.json();
    const calendars = calendarsData.items || [];

    console.log('Retrieved calendars:', calendars);

    // Return calendars for selection
    return Response.json({
      success: true,
      calendars: calendars.map(cal => ({
        id: cal.id,
        summary: cal.summary,
        description: cal.description || ''
      }))
    });
  } catch (error) {
    console.error('Error in connectAgentGoogleCalendar:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});