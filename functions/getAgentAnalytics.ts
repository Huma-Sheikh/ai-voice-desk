export default async function getAgentAnalytics(request) {
  const { agent_id, start_date, end_date } = request.body;

  // Get conversations for this agent
  const conversations = await base44.asServiceRole.entities.Conversation.filter({
    agent_id,
    created_date: { $gte: start_date || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() }
  });

  // Get appointments for this agent
  const appointments = await base44.asServiceRole.entities.Appointment.filter({
    agent_id,
    created_date: { $gte: start_date || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() }
  });

  // Get leads for this agent
  const leads = await base44.asServiceRole.entities.Lead.filter({
    agent_id,
    created_date: { $gte: start_date || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() }
  });

  // Calculate metrics
  const totalCalls = conversations.length;
  const completedCalls = conversations.filter(c => c.status === 'completed').length;
  const avgDuration = conversations.reduce((acc, c) => acc + (c.duration || 0), 0) / totalCalls || 0;
  const successRate = totalCalls > 0 ? (completedCalls / totalCalls * 100).toFixed(1) : 0;

  const totalAppointments = appointments.length;
  const confirmedAppointments = appointments.filter(a => a.status === 'confirmed' || a.status === 'completed').length;

  const totalLeads = leads.length;
  const qualifiedLeads = leads.filter(l => l.status === 'qualified' || l.status === 'converted').length;
  const conversionRate = totalLeads > 0 ? (qualifiedLeads / totalLeads * 100).toFixed(1) : 0;

  // Get calls by outcome
  const outcomeBreakdown = conversations.reduce((acc, c) => {
    const outcome = c.outcome || 'other';
    acc[outcome] = (acc[outcome] || 0) + 1;
    return acc;
  }, {});

  // Get sentiment breakdown
  const sentimentBreakdown = conversations.reduce((acc, c) => {
    const sentiment = c.sentiment || 'neutral';
    acc[sentiment] = (acc[sentiment] || 0) + 1;
    return acc;
  }, {});

  return {
    agent_id,
    period: { start_date, end_date },
    calls: {
      total: totalCalls,
      completed: completedCalls,
      avgDuration: Math.round(avgDuration),
      successRate: parseFloat(successRate),
      byOutcome: outcomeBreakdown,
      bySentiment: sentimentBreakdown
    },
    appointments: {
      total: totalAppointments,
      confirmed: confirmedAppointments,
      confirmationRate: totalAppointments > 0 ? (confirmedAppointments / totalAppointments * 100).toFixed(1) : 0
    },
    leads: {
      total: totalLeads,
      qualified: qualifiedLeads,
      conversionRate: parseFloat(conversionRate)
    }
  };
}