export default async function getDashboardStats(request) {
  const { date_range = 30 } = request.body || {};
  
  const startDate = new Date(Date.now() - date_range * 24 * 60 * 60 * 1000).toISOString();

  // Get all data
  const [conversations, appointments, leads, agents] = await Promise.all([
    base44.asServiceRole.entities.Conversation.filter({ created_date: { $gte: startDate } }),
    base44.asServiceRole.entities.Appointment.filter({ created_date: { $gte: startDate } }),
    base44.asServiceRole.entities.Lead.filter({ created_date: { $gte: startDate } }),
    base44.asServiceRole.entities.AIAgent.list()
  ]);

  const totalCalls = conversations.length;
  const totalAppointments = appointments.length;
  const totalLeads = leads.length;

  // Calculate time saved (assuming 10 mins avg handling time per call)
  const timeSaved = Math.round(totalCalls * 10);

  // Get active agents
  const activeAgents = agents.filter(a => a.status === 'active').length;

  // Calculate trends (compare to previous period)
  const prevStartDate = new Date(Date.now() - date_range * 2 * 24 * 60 * 60 * 1000).toISOString();
  const prevConversations = await base44.asServiceRole.entities.Conversation.filter({
    created_date: { $gte: prevStartDate, $lt: startDate }
  });

  const callsTrend = prevConversations.length > 0 
    ? ((totalCalls - prevConversations.length) / prevConversations.length * 100).toFixed(1)
    : 0;

  // Get calls by day for chart
  const callsByDay = conversations.reduce((acc, c) => {
    const day = new Date(c.created_date).toLocaleDateString();
    acc[day] = (acc[day] || 0) + 1;
    return acc;
  }, {});

  const weeklyData = Object.entries(callsByDay)
    .sort((a, b) => new Date(a[0]) - new Date(b[0]))
    .slice(-7)
    .map(([day, calls]) => ({
      day: new Date(day).toLocaleDateString('en-US', { weekday: 'short' }),
      calls
    }));

  return {
    summary: {
      totalCalls,
      totalAppointments,
      totalLeads,
      timeSaved,
      activeAgents,
      callsTrend: parseFloat(callsTrend)
    },
    weeklyData,
    recentCalls: conversations.slice(0, 5).map(c => ({
      id: c.id,
      caller: c.caller_name || c.caller_phone,
      duration: c.duration,
      outcome: c.outcome,
      timestamp: c.created_date
    })),
    upcomingAppointments: appointments
      .filter(a => new Date(a.appointment_date) >= new Date())
      .slice(0, 5)
      .map(a => ({
        id: a.id,
        customer: a.customer_name,
        date: a.appointment_date,
        time: a.appointment_time
      }))
  };
}