import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Headphones, LogOut, Phone, Calendar, Users,
  TrendingUp, TrendingDown, Clock, CheckCircle2, Flame,
  Thermometer, Star, Mail, BarChart3, DollarSign, 
  ThumbsUp, Target, Minus, AlertTriangle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { base44 } from '@/api/base44Client';
import { 
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';

export default function ClientDashboard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const linkId = searchParams.get('link');

  const [session, setSession] = useState(null);
  const [stats, setStats] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [leads, setLeads] = useState([]);
  const [agents, setAgents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    // Check session
    const sessionData = localStorage.getItem('client_session');
    if (!sessionData) {
      navigate('/client-login?link=' + linkId);
      return;
    }

    const parsed = JSON.parse(sessionData);
    setSession(parsed);
    loadDashboardData(parsed.sub_account_id);
  }, [linkId, navigate]);

  const loadDashboardData = async (subAccountId) => {
    try {
      setIsLoading(true);
      
      // Fetch conversations
      const convData = await base44.entities.Conversation.filter({
        sub_account_id: subAccountId
      }, '-created_date', 50);
      setConversations(convData || []);

      // Fetch appointments
      const appData = await base44.entities.Appointment.filter({
        sub_account_id: subAccountId
      }, '-created_date', 50);
      setAppointments(appData || []);

      // Fetch leads
      const leadsData = await base44.entities.Lead.filter({
        sub_account_id: subAccountId
      }, '-created_date', 50);
      setLeads(leadsData || []);

      // Fetch agents
      const agentsData = await base44.entities.AIAgent.filter({
        sub_account_id: subAccountId
      });
      setAgents(agentsData || []);

      // Calculate stats
      const totalCalls = convData?.length || 0;
      const completedCalls = convData?.filter(c => c.status === 'completed').length || 0;
      const totalAppointments = appData?.length || 0;
      const totalLeads = leadsData?.length || 0;
      const hotLeads = leadsData?.filter(l => l.interest_level === 'high').length || 0;
      const successRate = totalCalls > 0 ? ((completedCalls / totalCalls) * 100).toFixed(1) : 0;
      
      // Calculate average call duration
      const callsWithDuration = convData?.filter(c => c.duration) || [];
      const avgDuration = callsWithDuration.length > 0 
        ? Math.round(callsWithDuration.reduce((acc, c) => acc + (c.duration || 0), 0) / callsWithDuration.length)
        : 0;

      setStats({
        totalCalls,
        completedCalls,
        totalAppointments,
        totalLeads,
        hotLeads,
        successRate,
        averageCallDuration: avgDuration
      });
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('client_session');
    navigate('/client-login?link=' + linkId);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <Headphones className="w-12 h-12 text-violet-600 mx-auto mb-4 animate-pulse" />
          <p className="text-slate-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
              <Headphones className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900">Kallee</h1>
              <p className="text-xs text-slate-600">{session?.client_name}</p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={handleLogout}
            className="flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </div>

      {error && (
        <div className="max-w-7xl mx-auto px-6 py-4">
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="text-3xl font-bold text-slate-900 mb-2">
            Welcome, {session?.client_name}
          </h2>
          <p className="text-slate-600">Here's an overview of your AI agent performance</p>
        </motion.div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="calls">Calls</TabsTrigger>
            <TabsTrigger value="leads">Leads</TabsTrigger>
            <TabsTrigger value="appointments">Appointments</TabsTrigger>
          </TabsList>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <AnalyticsSection conversations={conversations} leads={leads} appointments={appointments} />
          </TabsContent>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">Total Calls</CardTitle>
                  <Phone className="w-4 h-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900">{stats?.totalCalls || 0}</div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">Success Rate</CardTitle>
                  <TrendingUp className="w-4 h-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900">{stats?.successRate || 0}%</div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">Appointments</CardTitle>
                  <Calendar className="w-4 h-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900">{stats?.totalAppointments || 0}</div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">Total Leads</CardTitle>
                  <Users className="w-4 h-4 text-violet-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900">{stats?.totalLeads || 0}</div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">Avg Duration</CardTitle>
                  <Clock className="w-4 h-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900">
                    {stats?.averageCallDuration ? `${Math.round(stats.averageCallDuration / 60)}m` : '0m'}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Data */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Phone className="w-5 h-5 text-blue-600" />
                    Recent Calls
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {conversations.length > 0 ? (
                    <div className="space-y-3">
                      {conversations.slice(0, 5).map((call) => (
                        <div key={call.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                          <div>
                            <p className="font-medium text-sm text-slate-900">{call.caller_name || 'Unknown'}</p>
                            <p className="text-xs text-slate-500">{call.caller_phone || 'No phone'}</p>
                          </div>
                          <div className="text-right">
                            <Badge className={call.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}>
                              {call.status}
                            </Badge>
                            {call.duration && <p className="text-xs text-slate-500 mt-1">{Math.round(call.duration / 60)}m</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 text-center py-8">No calls yet</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Users className="w-5 h-5 text-violet-600" />
                    Recent Leads
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {leads.length > 0 ? (
                    <div className="space-y-3">
                      {leads.slice(0, 5).map((lead) => (
                        <div key={lead.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white text-xs font-medium">
                              {lead.name?.split(' ').map(n => n[0]).join('').slice(0, 2) || '?'}
                            </div>
                            <div>
                              <p className="font-medium text-sm text-slate-900">{lead.name}</p>
                              <p className="text-xs text-slate-500">{lead.email || lead.phone || 'No contact'}</p>
                            </div>
                          </div>
                          <InterestBadge level={lead.interest_level} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 text-center py-8">No leads yet</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Calls Tab */}
          <TabsContent value="calls" className="space-y-6">
            <CallsSection conversations={conversations} />
          </TabsContent>

          {/* Leads Tab */}
          <TabsContent value="leads" className="space-y-6">
            <LeadsSection leads={leads} />
          </TabsContent>

          {/* Appointments Tab */}
          <TabsContent value="appointments" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>All Appointments</CardTitle>
              </CardHeader>
              <CardContent>
                {appointments.length > 0 ? (
                  <div className="space-y-3">
                    {appointments.map((apt) => (
                      <div key={apt.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                            <Calendar className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{apt.customer_name}</p>
                            {apt.customer_email && <p className="text-sm text-slate-500">{apt.customer_email}</p>}
                            {apt.customer_phone && <p className="text-sm text-slate-500">{apt.customer_phone}</p>}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-slate-900">{apt.appointment_date}</p>
                          <p className="text-sm text-slate-500">{apt.appointment_time}</p>
                          <Badge className={
                            apt.status === 'confirmed' || apt.status === 'completed' ? 'bg-green-100 text-green-700' :
                            apt.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                            'bg-blue-100 text-blue-700'
                          }>
                            {apt.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-slate-500 py-12">No appointments scheduled yet</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function InterestBadge({ level }) {
  if (level === 'high') return <Badge className="bg-red-100 text-red-700"><Flame className="w-3 h-3 mr-1" />Hot</Badge>;
  if (level === 'medium') return <Badge className="bg-amber-100 text-amber-700"><Thermometer className="w-3 h-3 mr-1" />Warm</Badge>;
  return <Badge className="bg-blue-100 text-blue-700"><Star className="w-3 h-3 mr-1" />Cold</Badge>;
}

function StatusBadge({ status }) {
  const config = {
    new: 'bg-emerald-100 text-emerald-700',
    contacted: 'bg-blue-100 text-blue-700',
    qualified: 'bg-violet-100 text-violet-700',
    converted: 'bg-green-100 text-green-700',
    lost: 'bg-slate-100 text-slate-600'
  };
  return <Badge className={config[status] || config.new}>{status}</Badge>;
}

function CallsSection({ conversations }) {
  const [selectedCall, setSelectedCall] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const calls = conversations.map(c => ({
    id: c.id,
    caller: c.caller_name || 'Unknown',
    phone: c.caller_phone || 'N/A',
    duration: c.duration ? `${Math.floor(c.duration / 60)}:${(c.duration % 60).toString().padStart(2, '0')}` : '0:00',
    durationSec: c.duration || 0,
    status: c.status || 'active',
    outcome: c.outcome || 'other',
    sentiment: c.sentiment || 'neutral',
    time: c.created_date ? new Date(c.created_date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : 'N/A',
    date: c.created_date ? new Date(c.created_date).toLocaleDateString() : 'N/A',
    summary: c.metadata?.summary || c.transcript?.substring(0, 100) || 'No summary available',
    transcript: c.messages || [],
    recording_url: c.recording_url
  }));

  const filteredCalls = calls.filter(call => {
    const matchesStatus = statusFilter === 'all' || call.status === statusFilter;
    const matchesSearch = searchQuery === '' || 
      call.caller.toLowerCase().includes(searchQuery.toLowerCase()) ||
      call.phone.includes(searchQuery);
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status) => {
    const config = {
      completed: { color: 'bg-emerald-100 text-emerald-700', label: 'Completed' },
      transferred: { color: 'bg-blue-100 text-blue-700', label: 'Transferred' },
      failed: { color: 'bg-red-100 text-red-700', label: 'Failed' },
      active: { color: 'bg-amber-100 text-amber-700', label: 'Active' }
    };
    const c = config[status] || config.active;
    return <Badge className={c.color}>{c.label}</Badge>;
  };

  const getOutcomeBadge = (outcome) => {
    const config = {
      appointment_booked: { color: 'bg-violet-100 text-violet-700', label: 'Appointment Booked' },
      lead_captured: { color: 'bg-emerald-100 text-emerald-700', label: 'Lead Captured' },
      information_provided: { color: 'bg-blue-100 text-blue-700', label: 'Info Provided' },
      transferred: { color: 'bg-amber-100 text-amber-700', label: 'Transferred' },
      voicemail: { color: 'bg-slate-100 text-slate-700', label: 'Voicemail' },
      other: { color: 'bg-slate-100 text-slate-600', label: 'Other' }
    };
    const c = config[outcome] || config.other;
    return <Badge variant="outline" className={c.color}>{c.label}</Badge>;
  };

  const getSentimentIcon = (sentiment) => {
    if (sentiment === 'positive') return <span className="text-emerald-500">😊</span>;
    if (sentiment === 'negative') return <span className="text-red-500">😟</span>;
    return <span className="text-slate-400">😐</span>;
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
              <Phone className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{conversations.length}</p>
              <p className="text-sm text-slate-500">Total Calls</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{conversations.filter(c => c.status === 'completed').length}</p>
              <p className="text-sm text-slate-500">Completed</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{conversations.filter(c => c.status === 'transferred').length}</p>
              <p className="text-sm text-slate-500">Transferred</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{conversations.filter(c => c.status === 'failed').length}</p>
              <p className="text-sm text-slate-500">Failed</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search by name or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-4 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500"
        >
          <option value="all">All Status</option>
          <option value="completed">Completed</option>
          <option value="transferred">Transferred</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {/* Calls List */}
      <Card>
        <CardContent className="p-0">
          {filteredCalls.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {filteredCalls.map((call) => (
                <div
                  key={call.id}
                  onClick={() => setSelectedCall(selectedCall?.id === call.id ? null : call)}
                  className={`p-4 hover:bg-slate-50 cursor-pointer transition-colors ${selectedCall?.id === call.id ? 'bg-violet-50' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        call.status === 'completed' ? 'bg-emerald-100' :
                        call.status === 'transferred' ? 'bg-blue-100' : 'bg-red-100'
                      }`}>
                        <Phone className={`w-5 h-5 ${
                          call.status === 'completed' ? 'text-emerald-600' :
                          call.status === 'transferred' ? 'text-blue-600' : 'text-red-600'
                        }`} />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{call.caller}</p>
                        <p className="text-sm text-slate-500">{call.phone}</p>
                      </div>
                    </div>
                    <div className="text-right flex items-center gap-4">
                      <div className="hidden md:block">
                        {getOutcomeBadge(call.outcome)}
                      </div>
                      <div>
                        {getStatusBadge(call.status)}
                        <p className="text-sm text-slate-500 mt-1">{call.duration} • {call.time}</p>
                      </div>
                      <div className="text-xl">{getSentimentIcon(call.sentiment)}</div>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {selectedCall?.id === call.id && (
                    <div className="mt-4 pt-4 border-t border-slate-200 space-y-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-slate-500">Date</p>
                          <p className="font-medium">{call.date}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Duration</p>
                          <p className="font-medium">{call.duration}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Outcome</p>
                          <p className="font-medium capitalize">{call.outcome?.replace('_', ' ')}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Sentiment</p>
                          <p className="font-medium capitalize">{call.sentiment}</p>
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-sm text-slate-500 mb-1">Summary</p>
                        <p className="text-sm bg-violet-50 rounded-lg p-3 text-slate-700">{call.summary}</p>
                      </div>

                      {call.transcript && call.transcript.length > 0 && (
                        <div>
                          <p className="text-sm text-slate-500 mb-2">Transcript</p>
                          <div className="space-y-2 max-h-60 overflow-y-auto">
                            {call.transcript.map((msg, idx) => (
                              <div key={idx} className={`p-2 rounded-lg text-sm ${
                                msg.role === 'agent' ? 'bg-violet-50 border-l-2 border-violet-500' : 'bg-slate-50 border-l-2 border-slate-300'
                              }`}>
                                <p className="text-xs font-medium text-slate-500 mb-1">
                                  {msg.role === 'agent' ? 'AI Agent' : 'Caller'}
                                </p>
                                <p className="text-slate-700">{msg.content}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-slate-500 py-12">No calls recorded yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function LeadsSection({ leads }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [interestFilter, setInterestFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLead, setSelectedLead] = useState(null);

  const filteredLeads = leads.filter(lead => {
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    const matchesInterest = interestFilter === 'all' || lead.interest_level === interestFilter;
    const matchesSearch = searchQuery === '' || 
      lead.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.phone?.includes(searchQuery);
    return matchesStatus && matchesInterest && matchesSearch;
  });

  const getScoreBadge = (interest) => {
    if (interest === 'high') return <Badge className="bg-red-100 text-red-700"><Flame className="w-3 h-3 mr-1" />Hot</Badge>;
    if (interest === 'medium') return <Badge className="bg-amber-100 text-amber-700"><Thermometer className="w-3 h-3 mr-1" />Warm</Badge>;
    return <Badge className="bg-blue-100 text-blue-700"><Star className="w-3 h-3 mr-1" />Cold</Badge>;
  };

  const getStatusBadge = (status) => {
    const config = {
      new: 'bg-emerald-100 text-emerald-700',
      contacted: 'bg-blue-100 text-blue-700',
      qualified: 'bg-violet-100 text-violet-700',
      converted: 'bg-green-100 text-green-700',
      lost: 'bg-slate-100 text-slate-600'
    };
    return <Badge className={config[status] || config.new}>{status}</Badge>;
  };

  const getSourceLabel = (source) => {
    const labels = {
      phone_call: 'Phone Call',
      website_widget: 'Website Widget',
      demo: 'Demo',
      referral: 'Referral',
      other: 'Other'
    };
    return labels[source] || source;
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
              <Users className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{leads.length}</p>
              <p className="text-sm text-slate-500">Total Leads</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
              <Flame className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{leads.filter(l => l.interest_level === 'high').length}</p>
              <p className="text-sm text-slate-500">Hot Leads</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
              <Thermometer className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{leads.filter(l => l.interest_level === 'medium').length}</p>
              <p className="text-sm text-slate-500">Warm Leads</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Star className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{leads.filter(l => l.interest_level === 'low').length}</p>
              <p className="text-sm text-slate-500">Cold Leads</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search by name, email, phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-4 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>
        <select
          value={interestFilter}
          onChange={(e) => setInterestFilter(e.target.value)}
          className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500"
        >
          <option value="all">All Interest</option>
          <option value="high">Hot</option>
          <option value="medium">Warm</option>
          <option value="low">Cold</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500"
        >
          <option value="all">All Status</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="qualified">Qualified</option>
          <option value="converted">Converted</option>
          <option value="lost">Lost</option>
        </select>
      </div>

      {/* Leads List */}
      <Card>
        <CardContent className="p-0">
          {filteredLeads.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {filteredLeads.map((lead) => (
                <div
                  key={lead.id}
                  onClick={() => setSelectedLead(selectedLead?.id === lead.id ? null : lead)}
                  className={`p-4 hover:bg-slate-50 cursor-pointer transition-colors ${selectedLead?.id === lead.id ? 'bg-violet-50' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white font-medium">
                        {lead.name?.split(' ').map(n => n[0]).join('').slice(0, 2) || '?'}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{lead.name}</p>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          {lead.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{lead.email}</span>}
                        </div>
                        {lead.phone && <p className="text-sm text-slate-500">{lead.phone}</p>}
                      </div>
                    </div>
                    <div className="text-right flex items-center gap-3">
                      <div className="hidden md:block">{lead.company && <span className="text-sm text-slate-500">{lead.company}</span>}</div>
                      <div className="space-y-1">
                        {getScoreBadge(lead.interest_level)}
                        {getStatusBadge(lead.status)}
                      </div>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {selectedLead?.id === lead.id && (
                    <div className="mt-4 pt-4 border-t border-slate-200 space-y-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-slate-500">Company</p>
                          <p className="font-medium">{lead.company || '-'}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Source</p>
                          <p className="font-medium">{getSourceLabel(lead.source)}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Created</p>
                          <p className="font-medium">{lead.created_date ? new Date(lead.created_date).toLocaleDateString() : '-'}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Score</p>
                          <p className="font-medium">{lead.score || 0}/100</p>
                        </div>
                      </div>
                      
                      {lead.notes && (
                        <div>
                          <p className="text-sm text-slate-500 mb-1">Notes</p>
                          <p className="text-sm bg-slate-50 rounded-lg p-3 text-slate-700">{lead.notes}</p>
                        </div>
                      )}

                      {lead.tags && lead.tags.length > 0 && (
                        <div>
                          <p className="text-sm text-slate-500 mb-2">Tags</p>
                          <div className="flex flex-wrap gap-2">
                            {lead.tags.map((tag, idx) => (
                              <Badge key={idx} variant="outline">{tag}</Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2 pt-2">
                        {lead.phone && (
                          <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); window.open(`tel:${lead.phone}`); }}>
                            <Phone className="w-4 h-4 mr-2" />Call
                          </Button>
                        )}
                        {lead.email && (
                          <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); window.open(`mailto:${lead.email}`); }}>
                            <Mail className="w-4 h-4 mr-2" />Email
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-slate-500 py-12">No leads captured yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function AnalyticsSection({ conversations, leads, appointments }) {
  // Calculate stats
  const stats = useMemo(() => {
    const totalCalls = conversations.length;
    const totalDuration = conversations.reduce((acc, c) => acc + (c.duration || 0), 0);
    const avgDurationSec = totalCalls > 0 ? totalDuration / totalCalls : 0;
    const avgDurationMin = Math.floor(avgDurationSec / 60);
    const avgDurationSecRemainder = Math.floor(avgDurationSec % 60);
    
    const completed = conversations.filter(c => c.status === 'completed').length;
    const resolutionRate = totalCalls > 0 ? ((completed / totalCalls) * 100).toFixed(1) : 0;
    
    const positive = conversations.filter(c => c.sentiment === 'positive').length;
    const satisfactionScore = totalCalls > 0 ? ((positive / totalCalls) * 5).toFixed(1) : 0;
    
    return {
      totalCalls,
      avgDuration: `${avgDurationMin}:${avgDurationSecRemainder.toString().padStart(2, '0')}`,
      resolutionRate: parseFloat(resolutionRate),
      satisfactionScore: parseFloat(satisfactionScore),
      totalCost: (totalCalls * 0.45).toFixed(2),
      costPerCall: 0.45
    };
  }, [conversations]);

  // Calculate sentiment data
  const sentimentData = useMemo(() => {
    const positive = conversations.filter(c => c.sentiment === 'positive').length;
    const neutral = conversations.filter(c => c.sentiment === 'neutral').length;
    const negative = conversations.filter(c => c.sentiment === 'negative').length;
    const total = conversations.length || 1;
    return [
      { name: 'Positive', value: Math.round((positive / total) * 100) || 0, color: '#10b981' },
      { name: 'Neutral', value: Math.round((neutral / total) * 100) || 0, color: '#6b7280' },
      { name: 'Negative', value: Math.round((negative / total) * 100) || 0, color: '#ef4444' },
    ];
  }, [conversations]);

  // Calculate outcome data
  const outcomeData = useMemo(() => {
    const appointmentBooked = conversations.filter(c => c.outcome === 'appointment_booked').length;
    const infoProvided = conversations.filter(c => c.outcome === 'information_provided').length;
    const leadCaptured = conversations.filter(c => c.outcome === 'lead_captured').length;
    const transferred = conversations.filter(c => c.outcome === 'transferred').length;
    const other = conversations.filter(c => !c.outcome || c.outcome === 'other').length;
    return [
      { name: 'Appointment booked', value: appointmentBooked, color: '#8b5cf6' },
      { name: 'Info provided', value: infoProvided, color: '#3b82f6' },
      { name: 'Lead captured', value: leadCaptured, color: '#10b981' },
      { name: 'Transferred', value: transferred, color: '#f59e0b' },
      { name: 'Other', value: other, color: '#6b7280' },
    ];
  }, [conversations]);

  // Calculate call volume by day
  const callVolumeData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const last7Days = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dayName = days[date.getDay()];
      const dateStr = date.toISOString().split('T')[0];
      
      const dayCalls = conversations.filter(c => 
        c.created_date && c.created_date.startsWith(dateStr)
      );
      const resolved = dayCalls.filter(c => c.status === 'completed').length;
      
      last7Days.push({
        date: dayName,
        calls: dayCalls.length,
        resolved
      });
    }
    return last7Days;
  }, [conversations]);

  // Duration distribution
  const durationData = useMemo(() => {
    const ranges = [
      { range: '0-1 min', min: 0, max: 60 },
      { range: '1-2 min', min: 60, max: 120 },
      { range: '2-5 min', min: 120, max: 300 },
      { range: '5-10 min', min: 300, max: 600 },
      { range: '10+ min', min: 600, max: Infinity },
    ];
    
    return ranges.map(r => ({
      range: r.range,
      count: conversations.filter(c => 
        (c.duration || 0) >= r.min && (c.duration || 0) < r.max
      ).length
    }));
  }, [conversations]);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-slate-500 mb-1">
              <Phone className="w-4 h-4" />
              <span className="text-xs">Total Calls</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{stats.totalCalls}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-slate-500 mb-1">
              <Clock className="w-4 h-4" />
              <span className="text-xs">Avg Duration</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{stats.avgDuration}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-slate-500 mb-1">
              <CheckCircle2 className="w-4 h-4" />
              <span className="text-xs">Resolution Rate</span>
            </div>
            <p className="text-2xl font-bold text-emerald-600">{stats.resolutionRate}%</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-slate-500 mb-1">
              <ThumbsUp className="w-4 h-4" />
              <span className="text-xs">Satisfaction</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{stats.satisfactionScore}/5</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-slate-500 mb-1">
              <Users className="w-4 h-4" />
              <span className="text-xs">Total Leads</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{leads.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-slate-500 mb-1">
              <Calendar className="w-4 h-4" />
              <span className="text-xs">Appointments</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{appointments.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Call Volume Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Call Volume (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={callVolumeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                />
                <Legend />
                <Area type="monotone" dataKey="calls" stackId="1" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} name="Total" />
                <Area type="monotone" dataKey="resolved" stackId="2" stroke="#10b981" fill="#10b981" fillOpacity={0.6} name="Resolved" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Duration Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Duration Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={durationData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" stroke="#64748b" fontSize={12} />
                <YAxis dataKey="range" type="category" stroke="#64748b" fontSize={11} width={60} />
                <Tooltip />
                <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Pie Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Sentiment Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Sentiment Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={sentimentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {sentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-2">
              {sentimentData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm text-slate-600">{item.name} ({item.value}%)</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Call Outcomes */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Call Outcomes</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={outcomeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {outcomeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-3 mt-2">
              {outcomeData.map((item) => (
                <div key={item.name} className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs text-slate-600">{item.name} ({item.value})</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}