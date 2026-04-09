import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { 
  Phone, Search, Filter, Download, Play, Pause,
  PhoneIncoming, PhoneMissed, PhoneForwarded, PhoneOutgoing,
  Clock, User, FileText, ChevronRight, X, Volume2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DashboardLayout from '@/components/dashboard/DashboardLayout';

export default function Calls() {
  const [selectedCall, setSelectedCall] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const subAccountId = localStorage.getItem('currentSubAccountId');

  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ['conversations', subAccountId],
    queryFn: async () => {
      if (!subAccountId) return [];
      return await base44.entities.Conversation.filter({ sub_account_id: subAccountId });
    },
    enabled: !!subAccountId
  });

  const calls = conversations.length > 0 ? conversations.map(c => ({
    id: c.id,
    caller: c.caller_name || 'Unknown',
    phone: c.caller_phone || 'N/A',
    duration: c.duration ? `${Math.floor(c.duration / 60)}:${(c.duration % 60).toString().padStart(2, '0')}` : '0:00',
    status: c.status === 'completed' ? 'completed' : c.status === 'transferred' ? 'transferred' : 'missed',
    type: c.outcome || 'General Inquiry',
    time: new Date(c.created_date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    date: new Date(c.created_date).toDateString() === new Date().toDateString() ? 'Today' : 'Yesterday',
    agent: c.agent_id ? 'AI Agent' : 'Unknown',
    summary: c.metadata?.summary || 'No summary available',
    transcript: c.messages || []
  })) : [
    { 
      id: 1,
      caller: 'John Smith', 
      phone: '(555) 123-4567', 
      duration: '3:24', 
      status: 'completed',
      type: 'Appointment Booking',
      time: '10:34 AM',
      date: 'Today',
      agent: 'Sarah (Main)',
      summary: 'Caller requested an appointment for next Tuesday. Successfully booked for 10:00 AM.',
      transcript: [
        { role: 'ai', text: 'Good morning, thank you for calling Dr. Smith\'s office. This is Sarah, your virtual assistant. How may I help you today?' },
        { role: 'caller', text: 'Hi, I\'d like to schedule an appointment for a checkup.' },
        { role: 'ai', text: 'I\'d be happy to help you schedule that. Let me check our availability. Are you a new or existing patient?' },
        { role: 'caller', text: 'I\'m an existing patient, John Smith.' },
        { role: 'ai', text: 'Thank you, Mr. Smith. I found your record. I have availability next Tuesday at 10:00 AM or Thursday at 2:30 PM. Which works better for you?' },
        { role: 'caller', text: 'Tuesday at 10 works great.' },
        { role: 'ai', text: 'Perfect! I\'ve scheduled your appointment for Tuesday, January 28th at 10:00 AM with Dr. Smith. You\'ll receive a confirmation text shortly. Is there anything else I can help you with?' },
        { role: 'caller', text: 'No, that\'s all. Thank you!' },
        { role: 'ai', text: 'You\'re welcome! Have a great day, Mr. Smith.' },
      ]
    },
    { 
      id: 2,
      caller: 'Sarah Johnson', 
      phone: '(555) 234-5678', 
      duration: '1:45', 
      status: 'completed',
      type: 'General Inquiry',
      time: '10:26 AM',
      date: 'Today',
      agent: 'Sarah (Main)',
      summary: 'Caller asked about office hours and location. Information provided.',
      transcript: [
        { role: 'ai', text: 'Good morning, thank you for calling. How may I help you?' },
        { role: 'caller', text: 'What are your office hours?' },
        { role: 'ai', text: 'We\'re open Monday through Friday from 9 AM to 6 PM, and Saturdays from 9 AM to 1 PM. We\'re closed on Sundays.' },
        { role: 'caller', text: 'Great, and where are you located?' },
        { role: 'ai', text: 'We\'re located at 123 Main Street, Suite 200. There\'s parking available in the building garage.' },
        { role: 'caller', text: 'Thank you!' },
      ]
    },
    { 
      id: 3,
      caller: 'Mike Brown', 
      phone: '(555) 345-6789', 
      duration: '5:12', 
      status: 'transferred',
      type: 'Support Request',
      time: '10:19 AM',
      date: 'Today',
      agent: 'Sarah (Main)',
      summary: 'Complex billing issue. Transferred to human agent for resolution.',
      transcript: [
        { role: 'ai', text: 'Good morning, thank you for calling. How may I help you?' },
        { role: 'caller', text: 'I have a question about my last bill. There seems to be an error.' },
        { role: 'ai', text: 'I\'d be happy to help with billing questions. Can you tell me more about the issue?' },
        { role: 'caller', text: 'I was charged twice for the same visit and I need a refund.' },
        { role: 'ai', text: 'I understand your concern about the duplicate charge. For billing corrections and refunds, I\'ll connect you with our billing specialist who can resolve this immediately. Please hold while I transfer you.' },
      ]
    },
    { 
      id: 4,
      caller: 'Emily Davis', 
      phone: '(555) 456-7890', 
      duration: '2:38', 
      status: 'completed',
      type: 'Lead Qualification',
      time: '10:03 AM',
      date: 'Today',
      agent: 'Mike (Backup)',
      summary: 'New lead captured. Interested in premium service. High intent.',
      transcript: []
    },
    { 
      id: 5,
      caller: 'Unknown', 
      phone: '(555) 567-8901', 
      duration: '0:12', 
      status: 'missed',
      type: 'Voicemail',
      time: '9:47 AM',
      date: 'Today',
      agent: 'After Hours',
      summary: 'Call went to voicemail. No message left.',
      transcript: []
    },
    { 
      id: 6,
      caller: 'Robert Wilson', 
      phone: '(555) 678-9012', 
      duration: '4:15', 
      status: 'completed',
      type: 'Appointment Booking',
      time: '9:32 AM',
      date: 'Today',
      agent: 'Sarah (Main)',
      summary: 'Booked follow-up appointment for next week.',
      transcript: []
    },
    { 
      id: 7,
      caller: 'Lisa Anderson', 
      phone: '(555) 789-0123', 
      duration: '1:58', 
      status: 'completed',
      type: 'General Inquiry',
      time: '4:45 PM',
      date: 'Yesterday',
      agent: 'Sarah (Main)',
      summary: 'Inquired about services and pricing.',
      transcript: []
    },
    { 
      id: 8,
      caller: 'David Martinez', 
      phone: '(555) 890-1234', 
      duration: '6:22', 
      status: 'transferred',
      type: 'Support Request',
      time: '3:12 PM',
      date: 'Yesterday',
      agent: 'Mike (Backup)',
      summary: 'Technical issue requiring human assistance.',
      transcript: []
    },
  ];

  const filteredCalls = calls.filter(call => {
    const matchesStatus = statusFilter === 'all' || call.status === statusFilter;
    const matchesSearch = searchQuery === '' || 
      call.caller.toLowerCase().includes(searchQuery.toLowerCase()) ||
      call.phone.includes(searchQuery);
    return matchesStatus && matchesSearch;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <PhoneIncoming className="w-4 h-4 text-emerald-600" />;
      case 'transferred': return <PhoneForwarded className="w-4 h-4 text-blue-600" />;
      case 'missed': return <PhoneMissed className="w-4 h-4 text-red-600" />;
      default: return <Phone className="w-4 h-4 text-slate-600" />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed': return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Completed</Badge>;
      case 'transferred': return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">Transferred</Badge>;
      case 'missed': return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Missed</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <DashboardLayout currentPage="Calls">
      <div className="flex gap-6">
        {/* Main Content */}
        <div className={`flex-1 space-y-6 transition-all ${selectedCall ? 'lg:mr-96' : ''}`}>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Call History</h1>
              <p className="text-slate-600">View and manage all incoming calls</p>
            </div>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export Calls
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
                    <Phone className="w-5 h-5 text-violet-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{conversations.length}</p>
                    <p className="text-sm text-slate-500">Total Calls</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                    <PhoneIncoming className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{conversations.filter(c => c.status === 'completed').length}</p>
                    <p className="text-sm text-slate-500">Completed</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                    <PhoneForwarded className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{conversations.filter(c => c.status === 'transferred').length}</p>
                    <p className="text-sm text-slate-500">Transferred</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                    <PhoneMissed className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{conversations.filter(c => c.status === 'failed').length}</p>
                    <p className="text-sm text-slate-500">Failed</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                placeholder="Search by name or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="transferred">Transferred</SelectItem>
                <SelectItem value="missed">Missed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Calls List */}
          <Card>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-100">
                {isLoading ? (
                  <div className="p-8 text-center text-slate-500">Loading calls...</div>
                ) : filteredCalls.length === 0 ? (
                  <div className="p-8 text-center text-slate-500">No calls found</div>
                ) : filteredCalls.map((call) => (
                  <div
                    key={call.id}
                    onClick={() => setSelectedCall(call)}
                    className={`flex items-center justify-between p-4 hover:bg-slate-50 cursor-pointer transition-colors ${
                      selectedCall?.id === call.id ? 'bg-violet-50' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        call.status === 'completed' ? 'bg-emerald-100' :
                        call.status === 'transferred' ? 'bg-blue-100' : 'bg-red-100'
                      }`}>
                        {getStatusIcon(call.status)}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{call.caller}</p>
                        <p className="text-sm text-slate-500">{call.phone}</p>
                      </div>
                    </div>
                    <div className="hidden md:block flex-1 px-8">
                      <Badge variant="outline">{call.type}</Badge>
                    </div>
                    <div className="text-right flex items-center gap-4">
                      <div>
                        {getStatusBadge(call.status)}
                        <p className="text-sm text-slate-500 mt-1">{call.duration} • {call.time}</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Call Details Sidebar */}
        <AnimatePresence>
          {selectedCall && (
            <motion.div
              initial={{ x: 400, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 400, opacity: 0 }}
              className="fixed right-0 top-0 h-full w-96 bg-white border-l border-slate-200 shadow-xl z-50 overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-slate-900">Call Details</h2>
                  <Button variant="ghost" size="icon" onClick={() => setSelectedCall(null)}>
                    <X className="w-5 h-5" />
                  </Button>
                </div>

                {/* Call Info */}
                <div className="bg-slate-50 rounded-xl p-4 mb-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      selectedCall.status === 'completed' ? 'bg-emerald-100' :
                      selectedCall.status === 'transferred' ? 'bg-blue-100' : 'bg-red-100'
                    }`}>
                      {getStatusIcon(selectedCall.status)}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{selectedCall.caller}</p>
                      <p className="text-sm text-slate-500">{selectedCall.phone}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-slate-500">Duration</p>
                      <p className="font-medium text-slate-900">{selectedCall.duration}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Time</p>
                      <p className="font-medium text-slate-900">{selectedCall.time}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Agent</p>
                      <p className="font-medium text-slate-900">{selectedCall.agent}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Status</p>
                      {getStatusBadge(selectedCall.status)}
                    </div>
                  </div>
                </div>

                {/* AI Summary */}
                <div className="mb-6">
                  <h3 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    AI Summary
                  </h3>
                  <p className="text-slate-600 text-sm bg-violet-50 rounded-lg p-3">
                    {selectedCall.summary}
                  </p>
                </div>

                {/* Audio Player */}
                <div className="mb-6">
                  <h3 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">
                    <Volume2 className="w-4 h-4" />
                    Call Recording
                  </h3>
                  <div className="bg-slate-100 rounded-lg p-4">
                    <div className="flex items-center gap-3">
                      <Button size="icon" className="bg-violet-600 hover:bg-violet-700">
                        <Play className="w-4 h-4 text-white" />
                      </Button>
                      <div className="flex-1">
                        <div className="h-1 bg-slate-300 rounded-full">
                          <div className="w-0 h-full bg-violet-600 rounded-full" />
                        </div>
                        <div className="flex justify-between mt-1 text-xs text-slate-500">
                          <span>0:00</span>
                          <span>{selectedCall.duration}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Transcript */}
                {selectedCall.transcript.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      Transcript
                    </h3>
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {selectedCall.transcript.map((msg, idx) => (
                        <div 
                          key={idx}
                          className={`p-3 rounded-lg text-sm ${
                            msg.role === 'ai' 
                              ? 'bg-violet-50 border border-violet-100' 
                              : 'bg-slate-50 border border-slate-100'
                          }`}
                        >
                          <p className={`text-xs font-medium mb-1 ${
                            msg.role === 'ai' ? 'text-violet-600' : 'text-slate-600'
                          }`}>
                            {msg.role === 'ai' ? 'AI Agent' : 'Caller'}
                          </p>
                          <p className="text-slate-700">{msg.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
}