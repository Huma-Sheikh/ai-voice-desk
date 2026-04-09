import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { 
  Phone, Calendar, Users, TrendingUp, Clock, DollarSign,
  PhoneIncoming, PhoneMissed, PhoneForwarded, ArrowUpRight,
  ArrowDownRight, Bot, CheckCircle2, AlertCircle, BarChart3
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts';

export default function Dashboard() {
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

  const stats = [
    { 
      label: 'Calls Today', 
      value: conversations.length.toString(), 
      change: '+12%', 
      trend: 'up',
      icon: Phone,
      color: 'violet'
    },
    { 
      label: 'Appointments Booked', 
      value: appointments.length.toString(), 
      change: '+8%', 
      trend: 'up',
      icon: Calendar,
      color: 'emerald'
    },
    { 
      label: 'Leads Captured', 
      value: leads.length.toString(), 
      change: '+23%', 
      trend: 'up',
      icon: Users,
      color: 'blue'
    },
    { 
      label: 'Time Saved', 
      value: '42hrs', 
      change: '+15%', 
      trend: 'up',
      icon: Clock,
      color: 'amber'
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

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const recentCalls = conversations.slice(0, 5).map(c => ({
    caller: c.caller_name || 'Unknown',
    phone: c.caller_phone || 'N/A',
    duration: c.duration ? `${Math.floor(c.duration / 60)}:${(c.duration % 60).toString().padStart(2, '0')}` : '0:00',
    status: c.status,
    type: c.outcome || 'General Inquiry',
    time: (() => {
      const diff = Math.floor((new Date() - new Date(c.created_date)) / 60000);
      if (diff < 60) return `${diff} min ago`;
      if (diff < 1440) return `${Math.floor(diff / 60)} hr ago`;
      return `${Math.floor(diff / 1440)} days ago`;
    })()
  }));

  const upcomingAppointments = appointments
    .filter(a => new Date(a.appointment_date) >= today)
    .slice(0, 4)
    .map(a => ({
      name: `${a.customer_name}`,
      time: a.appointment_time,
      date: new Date(a.appointment_date).toDateString() === today.toDateString() ? 'Today' : 'Tomorrow'
    }));

  const agentPerformance = agents.map(agent => {
    const agentCalls = conversations.filter(c => c.agent_id === agent.id);
    const successfulCalls = agentCalls.filter(c => c.status === 'completed').length;
    return {
      name: agent.name,
      calls: agentCalls.length,
      successRate: agentCalls.length > 0 ? Math.round((successfulCalls / agentCalls.length) * 100) : 0,
      status: agent.status
    };
  });

  const getLast7Days = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      date.setHours(0, 0, 0, 0);
      return { 
        day: days[date.getDay()],
        date
      };
    });
  };

  const weeklyData = getLast7Days().map(({ day, date }) => {
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    
    const dayCalls = conversations.filter(c => {
      const callDate = new Date(c.created_date);
      return callDate >= date && callDate < nextDay;
    }).length;

    const dayAppointments = appointments.filter(a => {
      const aptDate = new Date(a.created_date);
      return aptDate >= date && aptDate < nextDay;
    }).length;

    const dayLeads = leads.filter(l => {
      const leadDate = new Date(l.created_date);
      return leadDate >= date && leadDate < nextDay;
    }).length;

    return { day, calls: dayCalls, appointments: dayAppointments, leads: dayLeads };
  });

  return (
    <DashboardLayout currentPage="Dashboard">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
            <p className="text-slate-600">Welcome back! Here's what's happening today.</p>
          </div>
          <div className="flex gap-3">
            <Link to={createPageUrl('AIAgents')}>
              <Button variant="outline">
                <Bot className="w-4 h-4 mr-2" />
                Manage Agents
              </Button>
            </Link>
            <Link to={createPageUrl('Analytics')}>
              <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white">
                <BarChart3 className="w-4 h-4 mr-2" />
                Full Report
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className="relative overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-slate-600 mb-1">{stat.label}</p>
                      <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
                      <div className={`flex items-center gap-1 mt-2 text-sm ${stat.trend === 'up' ? 'text-emerald-600' : 'text-red-600'}`}>
                        {stat.trend === 'up' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                        {stat.change} vs last week
                      </div>
                    </div>
                    <div className={`w-12 h-12 rounded-xl bg-${stat.color}-100 flex items-center justify-center`}>
                      <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Calls Chart */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Weekly Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyData}>
                    <defs>
                      <linearGradient id="colorCalls" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="calls" 
                      stroke="#8b5cf6" 
                      strokeWidth={2}
                      fill="url(#colorCalls)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Call Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                    <PhoneIncoming className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">Completed</p>
                    <p className="text-sm text-slate-500">Handled by AI</p>
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-900">812</p>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                    <PhoneForwarded className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">Transferred</p>
                    <p className="text-sm text-slate-500">To human agent</p>
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-900">28</p>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                    <PhoneMissed className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">Missed</p>
                    <p className="text-sm text-slate-500">Went to voicemail</p>
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-900">7</p>
              </div>
              <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-600">Success Rate</p>
                  <p className="text-lg font-bold text-emerald-600">99.2%</p>
                </div>
                <div className="mt-2 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full" style={{ width: '99.2%' }} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Recent Calls */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-semibold">Recent Calls</CardTitle>
              <Link to={createPageUrl('Calls')}>
                <Button variant="ghost" size="sm">View All</Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentCalls.length === 0 ? (
                  <p className="text-slate-500 text-sm text-center py-4">No calls yet</p>
                ) : recentCalls.map((call, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        call.status === 'completed' ? 'bg-emerald-100' :
                        call.status === 'transferred' ? 'bg-blue-100' : 'bg-red-100'
                      }`}>
                        {call.status === 'completed' ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> :
                         call.status === 'transferred' ? <PhoneForwarded className="w-5 h-5 text-blue-600" /> :
                         <PhoneMissed className="w-5 h-5 text-red-600" />}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{call.caller}</p>
                        <p className="text-sm text-slate-500">{call.phone}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="mb-1">{call.type}</Badge>
                      <p className="text-sm text-slate-500">{call.duration} • {call.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Side Cards */}
          <div className="space-y-6">
            {/* Upcoming Appointments */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-semibold">Upcoming</CardTitle>
                <Link to={createPageUrl('Appointments')}>
                  <Button variant="ghost" size="sm">View All</Button>
                </Link>
              </CardHeader>
              <CardContent className="space-y-3">
                {upcomingAppointments.length === 0 ? (
                  <p className="text-slate-500 text-sm text-center py-4">No upcoming appointments</p>
                ) : upcomingAppointments.map((apt, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50">
                    <div className="w-2 h-2 rounded-full bg-violet-500" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 text-sm truncate">{apt.name}</p>
                      <p className="text-xs text-slate-500">{apt.time} • {apt.date}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* AI Agents */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-semibold">AI Agents</CardTitle>
                <Link to={createPageUrl('AIAgents')}>
                  <Button variant="ghost" size="sm">Manage</Button>
                </Link>
              </CardHeader>
              <CardContent className="space-y-3">
                {agentPerformance.length === 0 ? (
                  <p className="text-slate-500 text-sm text-center py-4">No agents yet</p>
                ) : agentPerformance.map((agent, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center">
                        <Bot className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 text-sm">{agent.name}</p>
                        <p className="text-xs text-slate-500">{agent.calls} calls</p>
                      </div>
                    </div>
                    <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                      {agent.successRate}%
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}