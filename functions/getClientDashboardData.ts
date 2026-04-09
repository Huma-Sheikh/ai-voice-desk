import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const { sub_account_id, session_token } = body;

    if (!sub_account_id) {
      return Response.json({ error: 'Missing sub_account_id' }, { status: 400 });
    }

    // Fetch all data for the sub-account using service role
    const [conversations, leads, agents, voices, knowledgeBase, calendarEvents, subAccountData] = await Promise.all([
      base44.asServiceRole.entities.Conversation.filter({ sub_account_id }).catch(() => []),
      base44.asServiceRole.entities.Lead.filter({ sub_account_id }).catch(() => []),
      base44.asServiceRole.entities.AIAgent.filter({ sub_account_id }).catch(() => []),
      base44.asServiceRole.entities.VoiceLibrary.filter({ sub_account_id }).catch(() => []),
      base44.asServiceRole.entities.KnowledgeBase.filter({ sub_account_id }).catch(() => []),
      base44.asServiceRole.entities.CalendarEvent.filter({ sub_account_id }).catch(() => []),
      base44.asServiceRole.entities.SubAccount.filter({ id: sub_account_id }).catch(() => [])
    ]);

    return Response.json({
      conversations: conversations || [],
      leads: leads || [],
      agents: agents || [],
      voices: voices || [],
      knowledgeBase: knowledgeBase || [],
      calendarEvents: calendarEvents || [],
      subAccount: subAccountData?.[0] || null
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});