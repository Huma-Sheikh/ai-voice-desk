import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { 
  BarChart3, TrendingUp, TrendingDown, Phone, Calendar, Users,
  Clock, DollarSign, Download, Filter, ChevronDown
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

export default function Analytics() {
  const [dateRange, setDateRange] = useState('30d');
  const subAccountId = localStorage.getItem('currentSubAccountId');

  const { data: conversations = [] } = useQuery({
    queryKey: ['conversations', subAccountId],
    queryFn: async () => {
      if (!subAccountId) return [];
      return await base44.entities.Conversation.filter({ sub_account_id: subAccountId });
    },
    enabled: !!subAccountId
  });

  const { data: appointments = [] } = useQuery({
    queryKey: ['appointments', subAccountId],
    queryFn: async () => {
      if (!subAccountId) return [];
      return await base44.entities.Appointment.filter({ sub_account_id: subAccountId });
    },
    enabled: !!subAccountId
  });

  const { data: leads = [] } = useQuery({
    queryKey: ['leads', subAccountId],
    queryFn: async () => {
      if (!subAccountId) return [];
      return await base44.entities.Lead.filter({ sub_account_id: subAccountId });
    },
    enabled: !!subAccountId
  });

  const getDaysRange = () => {
    const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : dateRange === '90d' ? 90 : 365;
    return Array.from({ length: Math.min(days, 14) }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (Math.min(days, 14) - 1 - i));
      date.setHours(0, 0, 0, 0);
      return date;
    });
  };

  const dailyData = getDaysRange().map(date => {
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      calls: conversations.filter(c => {
        const d = new Date(c.created_date);
        return d >= date && d < nextDay;
      }).length,
      appointments: appointments.filter(a => {
        const d = new Date(a.created_date);
        return d >= date && d < nextDay;
      }).length,
      leads: leads.filter(l => {
        const d = new Date(l.created_date);
        return d >= date && d < nextDay;
      }).length
    };
  });

  const callOutcomes = [
    { name: 'Completed', value: conversations.filter(c => c.status === 'completed').length, color: '#10b981' },
    { name: 'Transferred', value: conversations.filter(c => c.status === 'transferred').length, color: '#3b82f6' },
    { name: 'Failed', value: conversations.filter(c => c.status === 'failed').length, color: '#ef4444' },
  ];

  const leadsByScore = [
    { name: 'High', value: leads.filter(l => l.interest_level === 'high').length, color: '#ef4444' },
    { name: 'Medium', value: leads.filter(l => l.interest_level === 'medium').length, color: '#f59e0b' },
    { name: 'Low', value: leads.filter(l => l.interest_level === 'low').length, color: '#3b82f6' },
  ];

  const appointmentsByType = Array.from(
    appointments.reduce((acc, a) => {
      const status = a.status || 'scheduled';
      acc.set(status, (acc.get(status) || 0) + 1);
      return acc;
    }, new Map()),
    ([type, count]) => ({ type, count })
  );

  const totalCalls = conversations.length;
  const totalAppointments = appointments.length;
  const totalLeads = leads.length;
  const hoursSaved = Math.round(conversations.reduce((acc, c) => acc + (c.duration || 0), 0) / 3600);

  const stats = [
    { 
      label: 'Total Calls', 
      value: totalCalls.toLocaleString(), 
      change: '+12.5%', 
      trend: 'up',
      icon: Phone,
      color: 'violet'
    },
    { 
      label: 'Appointments Booked', 
      value: totalAppointments.toLocaleString(), 
      change: '+8.2%', 
      trend: 'up',
      icon: Calendar,
      color: 'emerald'
    },
    { 
      label: 'Leads Captured', 
      value: totalLeads.toLocaleString(), 
      change: '+23.4%', 
      trend: 'up',
      icon: Users,
      color: 'blue'
    },
    { 
      label: 'Hours Saved', 
      value: hoursSaved.toString(), 
      change: '+15.8%', 
      trend: 'up',
      icon: Clock,
      color: 'amber'
    },
    { 
      label: 'Cost Savings', 
      value: `$${(hoursSaved * 25).toLocaleString()}`, 
      change: '+18.2%', 
      trend: 'up',
      icon: DollarSign,
      color: 'emerald'
    },
  ];

  const { data: agents = [] } = useQuery({
    queryKey: ['agents', subAccountId],
    queryFn: async () => {
      if (!subAccountId) return [];
      return await base44.entities.AIAgent.filter({ sub_account_id: subAccountId });
    },
    enabled: !!subAccountId
  });

  const agentPerformance = agents.map(agent => {
    const agentCalls = conversations.filter(c => c.agent_id === agent.id);
    const successfulCalls = agentCalls.filter(c => c.status === 'completed').length;
    const avgDuration = agentCalls.length > 0 
      ? agentCalls.reduce((acc, c) => acc + (c.duration || 0), 0) / agentCalls.length
      : 0;
    const minutes = Math.floor(avgDuration / 60);
    const seconds = Math.floor(avgDuration % 60);

    return {
      name: agent.name,
      calls: agentCalls.length,
      successRate: agentCalls.length > 0 ? ((successfulCalls / agentCalls.length) * 100).toFixed(1) : 0,
      avgDuration: `${minutes}:${seconds.toString().padStart(2, '0')}`
    };
  });

  return (
    <DashboardLayout currentPage="Analytics">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
            <p className="text-slate-600">Detailed performance metrics and insights</p>
          </div>
          <div className="flex gap-3">
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
                <SelectItem value="1y">Last year</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {stats.map((stat, idx) => (
            <Card key={idx}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-slate-600 mb-1">{stat.label}</p>
                    <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                    <div className={`flex items-center gap-1 mt-1 text-sm ${stat.trend === 'up' ? 'text-emerald-600' : 'text-red-600'}`}>
                      {stat.trend === 'up' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      {stat.change}
                    </div>
                  </div>
                  <div className={`w-10 h-10 rounded-lg bg-${stat.color}-100 flex items-center justify-center`}>
                    <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts Row 1 */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Chart */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Call Volume Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyData}>
                    <defs>
                      <linearGradient id="colorCalls" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorAppointments" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                      }}
                    />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="calls" 
                      stroke="#8b5cf6" 
                      strokeWidth={2}
                      fill="url(#colorCalls)"
                      name="Calls"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="appointments" 
                      stroke="#10b981" 
                      strokeWidth={2}
                      fill="url(#colorAppointments)"
                      name="Appointments"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Call Outcomes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Call Outcomes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={callOutcomes}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {callOutcomes.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {callOutcomes.map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm text-slate-600">{item.name}</span>
                    </div>
                    <span className="font-semibold text-slate-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Appointments by Type */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Appointments by Type</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={appointmentsByType} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" stroke="#64748b" fontSize={12} />
                    <YAxis dataKey="type" type="category" stroke="#64748b" fontSize={12} width={100} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Lead Scores */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Leads by Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={leadsByScore}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {leadsByScore.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {leadsByScore.map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm text-slate-600">{item.name}</span>
                    </div>
                    <span className="font-semibold text-slate-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Agent Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">AI Agent Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 font-semibold text-slate-600">Agent</th>
                    <th className="text-right py-3 px-4 font-semibold text-slate-600">Total Calls</th>
                    <th className="text-right py-3 px-4 font-semibold text-slate-600">Success Rate</th>
                    <th className="text-right py-3 px-4 font-semibold text-slate-600">Avg Duration</th>
                    <th className="text-right py-3 px-4 font-semibold text-slate-600">Performance</th>
                  </tr>
                </thead>
                <tbody>
                  {agentPerformance.map((agent) => (
                    <tr key={agent.name} className="border-b border-slate-100">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white text-sm font-medium">
                            {agent.name[0]}
                          </div>
                          <span className="font-medium text-slate-900">{agent.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right font-medium text-slate-900">{agent.calls.toLocaleString()}</td>
                      <td className="py-4 px-4 text-right">
                        <Badge className="bg-emerald-100 text-emerald-700">{agent.successRate}%</Badge>
                      </td>
                      <td className="py-4 px-4 text-right text-slate-600">{agent.avgDuration}</td>
                      <td className="py-4 px-4 text-right">
                        <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden ml-auto">
                          <div 
                            className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full"
                            style={{ width: `${agent.successRate}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}