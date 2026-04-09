import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const diagnostics = {
      timestamp: new Date().toISOString(),
      checks: []
    };

    // Check 1: Twilio credentials
    const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID');
    const authToken = Deno.env.get('TWILIO_AUTH_TOKEN');
    
    diagnostics.checks.push({
      name: 'Twilio Credentials',
      status: accountSid && authToken ? '✅ PASS' : '❌ FAIL',
      details: {
        accountSid: accountSid ? `Set (${accountSid.substring(0, 10)}...)` : 'NOT SET',
        authToken: authToken ? 'Set (hidden)' : 'NOT SET'
      }
    });

    if (!accountSid || !authToken) {
      return Response.json(diagnostics);
    }

    // Check 2: Get Twilio numbers
    const numbersResponse = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/IncomingPhoneNumbers.json`,
      {
        headers: {
          'Authorization': 'Basic ' + btoa(`${accountSid}:${authToken}`)
        }
      }
    );

    if (!numbersResponse.ok) {
      diagnostics.checks.push({
        name: 'Twilio API Access',
        status: '❌ FAIL',
        details: `HTTP ${numbersResponse.status}: ${await numbersResponse.text()}`
      });
      return Response.json(diagnostics);
    }

    const numbersData = await numbersResponse.json();
    diagnostics.checks.push({
      name: 'Twilio Numbers',
      status: numbersData.incoming_phone_numbers.length > 0 ? '✅ PASS' : '⚠️ WARNING',
      details: {
        count: numbersData.incoming_phone_numbers.length,
        numbers: numbersData.incoming_phone_numbers.map(n => ({
          phone: n.phone_number,
          friendlyName: n.friendly_name,
          voiceUrl: n.voice_url || 'NOT SET',
          sid: n.sid
        }))
      }
    });

    // Check 3: Get agents with phone numbers
    const agents = await base44.asServiceRole.entities.AIAgent.list();
    const agentsWithPhones = agents.filter(a => a.phone_number);
    
    diagnostics.checks.push({
      name: 'Agents Configuration',
      status: agentsWithPhones.length > 0 ? '✅ PASS' : '⚠️ WARNING',
      details: {
        totalAgents: agents.length,
        agentsWithPhones: agentsWithPhones.length,
        agents: agentsWithPhones.map(a => ({
          name: a.name,
          phone: a.phone_number,
          inboundEnabled: a.inbound_enabled,
          id: a.id
        }))
      }
    });

    // Check 4: Webhook configuration
    const url = new URL(req.url);
    const expectedWebhookUrl = `${url.protocol}//${url.host}/api/functions/handleIncomingTwilioCall`;
    
    const webhookMatches = [];
    for (const number of numbersData.incoming_phone_numbers) {
      const agent = agentsWithPhones.find(a => a.phone_number === number.phone_number);
      webhookMatches.push({
        phone: number.phone_number,
        hasAgent: !!agent,
        agentName: agent?.name || 'None',
        currentWebhook: number.voice_url || 'NOT SET',
        correctWebhook: number.voice_url === expectedWebhookUrl,
        expectedWebhook: expectedWebhookUrl
      });
    }

    diagnostics.checks.push({
      name: 'Webhook Configuration',
      status: webhookMatches.some(m => m.hasAgent && !m.correctWebhook) ? '❌ FAIL' : '✅ PASS',
      details: {
        expectedWebhookUrl,
        matches: webhookMatches
      }
    });

    // Overall status
    const allPassed = diagnostics.checks.every(c => c.status.includes('✅'));
    diagnostics.overallStatus = allPassed ? '✅ ALL CHECKS PASSED' : '❌ ISSUES FOUND';

    return Response.json(diagnostics, { status: 200 });

  } catch (error) {
    return Response.json({ 
      error: error.message,
      stack: error.stack 
    }, { status: 500 });
  }
});