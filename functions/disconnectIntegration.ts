import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { integration_type } = body;

    if (!integration_type) {
      return Response.json({ error: 'Integration type is required' }, { status: 400 });
    }

    const updateData = {};

    switch (integration_type) {
      case 'calendly':
        updateData.calendly_connected = false;
        updateData.calendly_email = null;
        break;
      case 'outlook':
        updateData.outlook_connected = false;
        updateData.outlook_email = null;
        break;
      case 'deepgram':
        updateData.deepgram_connected = false;
        updateData.deepgram_api_key = null;
        break;
      case 'twilio':
        updateData.twilio_connected = false;
        updateData.twilio_account_sid = null;
        updateData.twilio_auth_token = null;
        updateData.twilio_phone_number = null;
        break;
      case 'elevenlabs':
        updateData.elevenlabs_connected = false;
        updateData.elevenlabs_api_key = null;
        break;
      case 'openai':
        updateData.openai_connected = false;
        updateData.openai_api_key = null;
        break;
      case 'google':
        updateData.google_calendar_connected = false;
        updateData.google_calendar_email = null;
        break;
      default:
        return Response.json({ error: 'Unknown integration type' }, { status: 400 });
    }

    await base44.auth.updateMe(updateData);

    return Response.json({
      success: true,
      message: `${integration_type} disconnected successfully`
    });
  } catch (error) {
    console.error('Error disconnecting integration:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});