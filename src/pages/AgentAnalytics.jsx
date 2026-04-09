import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { 
  ArrowLeft, TrendingUp, TrendingDown, Phone, Clock, 
  ThumbsUp, ThumbsDown, Minus, DollarSign, AlertTriangle,
  CheckCircle2, XCircle, ArrowUpRight, Filter, Download,
  Calendar, Bot, MessageSquare, Target
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';

export default function AgentAnalytics() {
  const [selectedAgent, setSelectedAgent] = useState('all');
  const [dateRange, setDateRange] = useState('7d');

  const { data: agents = [] } = useQuery({
    queryKey: ['agents'],
    queryFn: async () => {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      if (!subAccountId) return [];
      return base44.entities.AIAgent.filter({ sub_account_id: subAccountId });
    }
  });

  const { data: conversations = [] } = useQuery({
    queryKey: ['conversations', selectedAgent],
    queryFn: async () => {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      if (!subAccountId) return [];
      const filter = { sub_account_id: subAccountId };
      if (selectedAgent !== 'all') filter.agent_id = selectedAgent;
      return base44.entities.Conversation.filter(filter);
    }
  });

  const { data: leads = [] } = useQuery({
    queryKey: ['leads'],
    queryFn: async () => {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      if (!subAccountId) return [];
      return base44.entities.Lead.filter({ sub_account_id: subAccountId });
    }
  });

  const { data: appointments = [] } = useQuery({
    queryKey: ['appointments'],
    queryFn: async () => {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      if (!subAccountId) return [];
      return base44.entities.Appointment.filter({ sub_account_id: subAccountId });
    }
  });

  // Calculate real stats from live data
  const stats = React.useMemo(() => {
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

  // Calculate sentiment data from conversations
  const sentimentData = React.useMemo(() => {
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

  // Calculate outcome data from conversations
  const outcomeData = React.useMemo(() => {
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
  const callVolumeData = React.useMemo(() => {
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
        resolved,
        transferred: dayCalls.filter(c => c.outcome === 'transferred').length
      });
    }
    return last7Days;
  }, [conversations]);

  // Duration distribution
  const durationData = React.useMemo(() => {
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

  // Cost data (simulated based on calls)
  const costData = React.useMemo(() => {
    return callVolumeData.map(day => ({
      date: day.date,
      llm: (day.calls * 0.28).toFixed(2),
      voice: (day.calls * 0.17).toFixed(2),
      total: (day.calls * 0.45).toFixed(2)
    }));
  }, [callVolumeData]);

  // Common issues (simulated - would need real data)
  const commonIssues = [
    { issue: "Pricing request not covered", count: Math.floor(conversations.length * 0.08), trend: 'up' },
    { issue: "Incorrect opening hours", count: Math.floor(conversations.length * 0.06), trend: 'down' },
    { issue: "Transfer requested by customer", count: Math.floor(conversations.length * 0.05), trend: 'stable' },
    { issue: "Complex technical question", count: Math.floor(conversations.length * 0.04), trend: 'up' },
    { issue: "Billing issue", count: Math.floor(conversations.length * 0.03), trend: 'down' },
  ];

  return (
    <DashboardLayout currentPage="AgentAnalytics">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl('AIAgents')}>
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Agent Analytics</h1>
              <p className="text-sm text-slate-600">Performance and detailed metrics</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Select value={selectedAgent} onValueChange={setSelectedAgent}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="All agents" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All agents</SelectItem>
                {agents.map(agent => (
                  <SelectItem key={agent.id} value={agent.id}>{agent.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-full sm:w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" className="hidden sm:flex">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-slate-500 mb-1">
                <Phone className="w-4 h-4" />
                <span className="text-xs">Total Calls</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">{stats.totalCalls}</p>
              <div className="flex items-center gap-1 text-emerald-600 text-xs mt-1">
                <TrendingUp className="w-3 h-3" />
                +12% vs last week
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-slate-500 mb-1">
                <Clock className="w-4 h-4" />
                <span className="text-xs">Avg Duration</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">{stats.avgDuration}</p>
              <div className="flex items-center gap-1 text-slate-500 text-xs mt-1">
                <Minus className="w-3 h-3" />
                Stable
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-slate-500 mb-1">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-xs">Resolution Rate</span>
              </div>
              <p className="text-2xl font-bold text-emerald-600">{stats.resolutionRate}%</p>
              <div className="flex items-center gap-1 text-emerald-600 text-xs mt-1">
                <TrendingUp className="w-3 h-3" />
                +2.1%
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-slate-500 mb-1">
                <ThumbsUp className="w-4 h-4" />
                <span className="text-xs">Satisfaction</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">{stats.satisfactionScore}/5</p>
              <div className="flex items-center gap-1 text-emerald-600 text-xs mt-1">
                <TrendingUp className="w-3 h-3" />
                +0.3
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-slate-500 mb-1">
                <DollarSign className="w-4 h-4" />
                <span className="text-xs">Total Cost</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">${stats.totalCost}</p>
              <div className="flex items-center gap-1 text-red-500 text-xs mt-1">
                <TrendingUp className="w-3 h-3" />
                +8%
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-slate-500 mb-1">
                <Target className="w-4 h-4" />
                <span className="text-xs">Cost/Call</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">${stats.costPerCall}</p>
              <div className="flex items-center gap-1 text-emerald-600 text-xs mt-1">
                <TrendingDown className="w-3 h-3" />
                -5%
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Call Volume Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Call Volume</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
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

          {/* Cost Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cost Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={costData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `$${v}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                    formatter={(value) => [`$${value}`, '']}
                  />
                  <Legend />
                  <Bar dataKey="llm" stackId="a" fill="#8b5cf6" name="LLM" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="voice" stackId="a" fill="#3b82f6" name="Voice" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Secondary Charts */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Sentiment Analysis */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Sentiment Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={sentimentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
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
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={outcomeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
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
                {outcomeData.slice(0, 3).map((item) => (
                  <div key={item.name} className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs text-slate-600">{item.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Duration Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Duration Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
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

        {/* Issues Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Identified Weaknesses</CardTitle>
              <Badge variant="outline" className="text-amber-600 border-amber-300">
                <AlertTriangle className="w-3 h-3 mr-1" />
                {commonIssues.length} issues detected
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {commonIssues.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 text-sm">{item.issue}</p>
                      <p className="text-xs text-slate-500">{item.count} occurrences this week</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge 
                      variant="outline" 
                      className={
                        item.trend === 'up' ? 'text-red-600 border-red-200' :
                        item.trend === 'down' ? 'text-emerald-600 border-emerald-200' :
                        'text-slate-600 border-slate-200'
                      }
                    >
                      {item.trend === 'up' ? <TrendingUp className="w-3 h-3 mr-1" /> :
                       item.trend === 'down' ? <TrendingDown className="w-3 h-3 mr-1" /> :
                       <Minus className="w-3 h-3 mr-1" />}
                      {item.trend === 'up' ? 'Increasing' : item.trend === 'down' ? 'Decreasing' : 'Stable'}
                    </Badge>
                    <Button variant="ghost" size="sm">
                      <ArrowUpRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}