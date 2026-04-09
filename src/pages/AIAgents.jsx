import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import VoiceConfigSection from '@/components/VoiceConfigSection';
import { 
  Bot, Plus, Settings, Mic, Globe, Clock, MessageSquare,
  Play, Pause, Edit2, Trash2, Copy, CheckCircle2, Power,
  Volume2, ChevronRight, X, Save, Sparkles, GitBranch, FileText
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import DashboardLayout from '@/components/dashboard/DashboardLayout';

export default function AIAgents() {
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [workingDays, setWorkingDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const queryClient = useQueryClient();

  const [newAgent, setNewAgent] = useState({
    name: '',
    role: '',
    agent_type: 'simple_prompt',
    voice_provider: 'openai',
    voice_id: 'alloy',
    voice_name: 'Alloy',
    language: 'en-US',
    tone: 'professional',
    greeting: "Hi! Thanks for calling [Business Name]. How can I help you today?"
  });

  const { data: agents = [], isLoading } = useQuery({
    queryKey: ['agents'],
    queryFn: async () => {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      if (!subAccountId) return [];
      return base44.entities.AIAgent.filter({ sub_account_id: subAccountId });
    },
    initialData: []
  });

  const { data: voiceLibrary = [] } = useQuery({
    queryKey: ['voiceLibrary'],
    queryFn: async () => {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      if (!subAccountId) return [];
      return base44.entities.VoiceLibrary.filter({ sub_account_id: subAccountId });
    },
    initialData: []
  });

  const { data: availableVoices } = useQuery({
    queryKey: ['availableVoices'],
    queryFn: async () => {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      if (!subAccountId) return { voices: { imported: [], elevenlabs: [], openai: [] } };
      const response = await base44.functions.invoke('getAvailableVoices', { subAccountId });
      return response.data;
    },
    initialData: { voices: { imported: [], elevenlabs: [], openai: [] } }
  });

  const createAgentMutation = useMutation({
    mutationFn: async (data) => {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      console.log('Creating agent with data:', {...data, sub_account_id: subAccountId});
      return base44.entities.AIAgent.create({...data, sub_account_id: subAccountId});
    },
    onSuccess: (createdAgent) => {
      console.log('Agent created:', createdAgent);
      queryClient.invalidateQueries(['agents']);
      setShowCreateModal(false);
      toast.success('Agent created successfully');
      setNewAgent({ name: '', role: '', agent_type: 'simple_prompt', voice_provider: 'openai', voice_id: 'alloy', voice_name: 'Alloy', language: 'en-US', tone: 'professional', greeting: "Hi! Thanks for calling [Business Name]. How can I help you today?" });
      // Navigate to configure page with the new agent
      setTimeout(() => {
        window.location.href = createPageUrl('AIAgentsNew') + '?id=' + createdAgent.id;
      }, 500);
    },
    onError: (error) => {
      console.error('Failed to create agent:', error);
      toast.error('Failed to create agent: ' + error.message);
    }
  });

  const updateAgentMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.AIAgent.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['agents']);
      toast.success('Agent updated');
    }
  });

  const deleteAgentMutation = useMutation({
    mutationFn: (id) => base44.entities.AIAgent.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['agents']);
      toast.success('Agent deleted successfully');
      setSelectedAgent(null);
    },
    onError: (error) => {
      console.error('Failed to delete agent:', error);
      toast.error('Failed to delete agent');
    }
  });

  const staticAgents = [
    {
      id: 1,
      name: 'Sarah',
      role: 'Main Receptionist',
      voice: 'Professional Female',
      language: 'English (US)',
      tone: 'Professional',
      status: 'active',
      calls: 412,
      successRate: 98,
      workingHours: '9 AM - 6 PM',
      greeting: 'Good morning, thank you for calling. This is Sarah, your virtual assistant. How may I help you today?',
      rules: [
        'Always greet callers warmly',
        'Collect name and phone number',
        'Book appointments when requested',
        'Transfer to human for billing issues'
      ]
    },
    {
      id: 2,
      name: 'Mike',
      role: 'Backup Agent',
      voice: 'Friendly Male',
      language: 'English (US)',
      tone: 'Friendly',
      status: 'active',
      calls: 235,
      successRate: 96,
      workingHours: '9 AM - 6 PM',
      greeting: 'Hi there! Thanks for calling. I\'m Mike, how can I help you today?',
      rules: [
        'Use casual, friendly language',
        'Focus on lead qualification',
        'Schedule callbacks for complex issues'
      ]
    },
    {
      id: 3,
      name: 'After Hours Bot',
      role: 'After Hours',
      voice: 'Neutral Voice',
      language: 'English (US)',
      tone: 'Concise',
      status: 'active',
      calls: 200,
      successRate: 94,
      workingHours: '6 PM - 9 AM',
      greeting: 'Thank you for calling. Our office is currently closed. I can take a message or help schedule a callback.',
      rules: [
        'Inform about office hours',
        'Take messages for urgent matters',
        'Schedule callbacks for next business day'
      ]
    },
  ];

  const allAgents = [...staticAgents, ...agents];

  const languages = [
    'English (US)', 'English (UK)', 'Spanish', 'French', 'German',
    'Portuguese', 'Italian', 'Mandarin', 'Japanese', 'Korean'
  ];

  return (
    <DashboardLayout currentPage="AIAgents">
      <div className="flex gap-6">
        {/* Main Content */}
        <div className={`flex-1 space-y-4 sm:space-y-6 transition-all ${selectedAgent ? 'lg:mr-[400px]' : ''}`}>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">AI Agents</h1>
              <p className="text-slate-600">Configure and manage your voice AI agents</p>
            </div>
            <Button 
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create New Agent
            </Button>
          </div>

          {/* Agents Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
            {allAgents.map((agent) => (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card 
                  className={`cursor-pointer transition-all hover:shadow-lg ${
                    selectedAgent?.id === agent.id ? 'ring-2 ring-violet-500' : ''
                  }`}
                  onClick={() => setSelectedAgent(agent)}
                >
                  <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center">
                        <Bot className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">{agent.name}</h3>
                        <p className="text-sm text-slate-500">{agent.role}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <Badge className={agent.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}>
                        {agent.status === 'active' ? 'Active' : 'Inactive'}
                      </Badge>
                      <Badge variant="outline" className={`text-xs ${agent.agent_type === 'workflow' ? 'border-violet-300 text-violet-600 bg-violet-50' : 'border-slate-300 text-slate-500'}`}>
                        {agent.agent_type === 'workflow' ? (
                          <><GitBranch className="w-3 h-3 mr-1" /> Workflow</>
                        ) : (
                          <><FileText className="w-3 h-3 mr-1" /> Simple</>
                        )}
                      </Badge>
                    </div>
                  </div>

                    <div className="space-y-2 mb-4 text-xs sm:text-sm">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Mic className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{agent.voice}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <Globe className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{agent.language}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{agent.workingHours}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                      <div>
                        <p className="text-xl sm:text-2xl font-bold text-slate-900">{agent.calls}</p>
                        <p className="text-xs sm:text-sm text-slate-500">Calls handled</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl sm:text-2xl font-bold text-emerald-600">{agent.successRate}%</p>
                        <p className="text-xs sm:text-sm text-slate-500">Success rate</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-4">
                      <Link to={createPageUrl('CallSimulator')} className="flex-1 min-w-[80px]">
                        <Button variant="outline" size="sm" className="w-full text-xs sm:text-sm">
                          <Play className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                          Test
                        </Button>
                      </Link>
                      <Link to={createPageUrl('AIAgentsNew') + (agent.id ? '?id=' + agent.id : '')} className="flex-1 min-w-[80px]">
                        <Button variant="outline" size="sm" className="w-full text-xs sm:text-sm">
                          <Settings className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                          Configure
                        </Button>
                      </Link>
                      <Button 
                         variant="outline" 
                         size="sm"
                         className="text-red-600 hover:text-red-700 hover:bg-red-50 px-2"
                         onClick={(e) => {
                           e.stopPropagation();
                           if (confirm(`Are you sure you want to delete ${agent.name}?`)) {
                             deleteAgentMutation.mutate(agent.id);
                           }
                         }}
                       >
                         <Trash2 className="w-4 h-4" />
                       </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Agent Configuration Sidebar */}
        <AnimatePresence>
          {selectedAgent && (
            <motion.div
              initial={{ x: 500, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 500, opacity: 0 }}
              className="fixed inset-0 lg:inset-auto lg:right-0 lg:top-0 lg:h-full lg:w-[400px] bg-white border-l border-slate-200 shadow-xl z-50 overflow-y-auto"
            >
              <div className="p-4 sm:p-6 pb-28">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-slate-900">Agent Configuration</h2>
                  <Button variant="ghost" size="icon" onClick={() => setSelectedAgent(null)}>
                    <X className="w-5 h-5" />
                  </Button>
                </div>

                <Tabs defaultValue="general" className="space-y-4 sm:space-y-6">
                  <TabsList className="grid grid-cols-4 w-full">
                    <TabsTrigger value="general" className="text-xs sm:text-sm px-1 sm:px-3">General</TabsTrigger>
                    <TabsTrigger value="voice" className="text-xs sm:text-sm px-1 sm:px-3">Voice</TabsTrigger>
                    <TabsTrigger value="actions" className="text-xs sm:text-sm px-1 sm:px-3">Actions</TabsTrigger>
                    <TabsTrigger value="rules" className="text-xs sm:text-sm px-1 sm:px-3">Rules</TabsTrigger>
                  </TabsList>

                  <TabsContent value="general" className="space-y-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Agent Name</Label>
                        <Input id="name" defaultValue={selectedAgent.name} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="role">Role Description</Label>
                        <Input id="role" defaultValue={selectedAgent.role} />
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <Label>Active Status</Label>
                          <p className="text-sm text-slate-500">Enable or disable this agent</p>
                        </div>
                        <Switch defaultChecked={selectedAgent.status === 'active'} />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <Label>Working Days</Label>
                      <div className="grid grid-cols-4 gap-2">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                          const isSelected = workingDays.includes(day);
                          return (
                            <button
                              key={day}
                              onClick={() => {
                                if (isSelected) {
                                  setWorkingDays(workingDays.filter(d => d !== day));
                                } else {
                                  setWorkingDays([...workingDays, day]);
                                }
                              }}
                              className={`px-2 py-2 text-xs border-2 rounded-lg font-medium transition-all ${
                                isSelected 
                                  ? 'border-violet-500 bg-violet-50 text-violet-700' 
                                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                              }`}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Working Hours</Label>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-xs text-slate-500">Start Time</Label>
                          <Input type="time" defaultValue="09:00" />
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500">End Time</Label>
                          <Input type="time" defaultValue="18:00" />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>After-Hours Behavior</Label>
                      <Select defaultValue="message">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="message">Play message & take voicemail</SelectItem>
                          <SelectItem value="reject">Reject call</SelectItem>
                          <SelectItem value="forward">Forward to emergency line</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </TabsContent>

                  <TabsContent value="voice" className="space-y-6">
                    <VoiceConfigSection agent={selectedAgent} />

                    <div className="space-y-2">
                      <Label>Language</Label>
                      <Select defaultValue={selectedAgent.language}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="multilingual">Multilingual (Auto-detect)</SelectItem>
                          {languages.map(lang => (
                            <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Conversation Tone</Label>
                      <Select defaultValue={selectedAgent.tone.toLowerCase()}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="professional">Professional</SelectItem>
                          <SelectItem value="friendly">Friendly</SelectItem>
                          <SelectItem value="formal">Formal</SelectItem>
                          <SelectItem value="casual">Casual</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Speaking Speed</Label>
                      <Slider defaultValue={[50]} max={100} step={1} className="mt-3" />
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>Slow</span>
                        <span>Normal</span>
                        <span>Fast</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Greeting Script</Label>
                      <Textarea 
                        defaultValue={selectedAgent.greeting}
                        rows={4}
                        className="resize-none"
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="actions" className="space-y-6">
                    <div className="space-y-2">
                      <Label>Call Actions</Label>
                      <p className="text-sm text-slate-500">Configure actions that run during the call lifecycle</p>
                    </div>

                    <Tabs defaultValue="after" className="space-y-4">
                      <TabsList className="grid grid-cols-3">
                        <TabsTrigger value="before">Before Call</TabsTrigger>
                        <TabsTrigger value="during">During Call</TabsTrigger>
                        <TabsTrigger value="after">After Call</TabsTrigger>
                      </TabsList>

                      <TabsContent value="before" className="space-y-4">
                        <div className="bg-slate-50 rounded-lg p-6 text-center">
                          <p className="text-sm text-slate-600 mb-4">No actions configured for before the call</p>
                          <Button variant="outline" size="sm">
                            <Plus className="w-4 h-4 mr-2" />
                            Add Action
                          </Button>
                        </div>
                      </TabsContent>

                      <TabsContent value="during" className="space-y-4">
                        <div className="bg-slate-50 rounded-lg p-6 text-center">
                          <p className="text-sm text-slate-600 mb-4">No actions configured during the call</p>
                          <Button variant="outline" size="sm">
                            <Plus className="w-4 h-4 mr-2" />
                            Add Action
                          </Button>
                        </div>
                      </TabsContent>

                      <TabsContent value="after" className="space-y-4">
                        <div className="bg-slate-50 rounded-lg p-4 mb-3">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
                                <MessageSquare className="w-4 h-4 text-violet-600" />
                              </div>
                              <div>
                                <p className="font-medium text-slate-900 text-sm">Send SMS Confirmation</p>
                                <p className="text-xs text-slate-500">Sends confirmation message after booking</p>
                              </div>
                            </div>
                            <Switch defaultChecked />
                          </div>
                        </div>
                        
                        <Button variant="outline" className="w-full">
                          <Plus className="w-4 h-4 mr-2" />
                          Add Action
                        </Button>
                      </TabsContent>
                    </Tabs>

                    <div className="pt-4 border-t">
                      <Link to={createPageUrl('Actions')}>
                        <Button variant="outline" className="w-full">
                          <Settings className="w-4 h-4 mr-2" />
                          Manage All Actions
                        </Button>
                      </Link>
                    </div>
                  </TabsContent>

                  <TabsContent value="rules" className="space-y-6">
                    <div className="space-y-2">
                      <Label>Business Rules</Label>
                      <p className="text-sm text-slate-500">Define how the agent should handle different situations</p>
                    </div>

                    <div className="space-y-3">
                      {selectedAgent.rules?.map((rule, idx) => (
                        <div key={idx} className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg">
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                          <span className="text-sm text-slate-700 flex-1">{rule}</span>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Edit2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>

                    <Button variant="outline" className="w-full">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Rule
                    </Button>

                    <div className="space-y-2">
                      <Label>Escalation Rules</Label>
                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                        <p className="text-sm text-amber-800">
                          Transfer call to human when:
                        </p>
                        <ul className="text-sm text-amber-700 mt-2 space-y-1">
                          <li>• Caller mentions "billing" or "refund"</li>
                          <li>• Caller asks to speak with a manager</li>
                          <li>• AI confidence is below 70%</li>
                        </ul>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="fixed bottom-0 left-0 right-0 flex gap-3 p-4 border-t border-slate-200 bg-white z-50">
                  <Button variant="outline" className="flex-1" onClick={() => setSelectedAgent(null)}>
                    Cancel
                  </Button>
                  <Button className="flex-1 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white">
                    <Save className="w-4 h-4 mr-2" />
                    Save
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Create Agent Modal */}
        <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New AI Agent</DialogTitle>
              <DialogDescription>Configure your new voice AI agent</DialogDescription>
            </DialogHeader>
            <div className="space-y-6 mt-4">
              {/* Agent Type Selection */}
              <div className="space-y-3">
                <Label>Agent Type <span className="text-red-500">*</span></Label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setNewAgent({...newAgent, agent_type: 'simple_prompt'})}
                    className={`p-4 border-2 rounded-xl text-left transition-all ${
                      newAgent.agent_type === 'simple_prompt'
                        ? 'border-violet-500 bg-violet-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <FileText className={`w-8 h-8 mb-2 ${newAgent.agent_type === 'simple_prompt' ? 'text-violet-600' : 'text-slate-400'}`} />
                    <div className="font-semibold text-slate-900">Simple Prompt</div>
                    <p className="text-xs text-slate-500 mt-1">Use a system prompt to guide the agent's behavior. Best for straightforward use cases.</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewAgent({...newAgent, agent_type: 'workflow'})}
                    className={`p-4 border-2 rounded-xl text-left transition-all ${
                      newAgent.agent_type === 'workflow'
                        ? 'border-violet-500 bg-violet-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <GitBranch className={`w-8 h-8 mb-2 ${newAgent.agent_type === 'workflow' ? 'text-violet-600' : 'text-slate-400'}`} />
                    <div className="font-semibold text-slate-900">Workflow</div>
                    <p className="text-xs text-slate-500 mt-1">Build a conversation flow with nodes and transitions. Best for complex scenarios.</p>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="new-name">Agent Name</Label>
                  <Input
                    id="new-name"
                    value={newAgent.name}
                    onChange={(e) => setNewAgent({...newAgent, name: e.target.value})}
                    placeholder="e.g., Sarah"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-role">Role Description</Label>
                  <Input
                    id="new-role"
                    value={newAgent.role}
                    onChange={(e) => setNewAgent({...newAgent, role: e.target.value})}
                    placeholder="e.g., Main Receptionist"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Voice Provider</Label>
                  <Select value={newAgent.voice_provider} onValueChange={(value) => {
                    const defaultVoice = value === 'openai' ? 'alloy' : (availableVoices.voices.elevenlabs[0]?.voice_id || availableVoices.voices.imported[0]?.voice_id);
                    const defaultVoiceName = value === 'openai' ? 'Alloy' : (availableVoices.voices.elevenlabs[0]?.name || availableVoices.voices.imported[0]?.name);
                    setNewAgent({
                      ...newAgent,
                      voice_provider: value,
                      voice_id: defaultVoice,
                      voice_name: defaultVoiceName
                    });
                  }}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="openai">OpenAI</SelectItem>
                      <SelectItem value="elevenlabs">ElevenLabs</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Voice Selection</Label>
                    <Link to={createPageUrl('VoiceLibrary')}>
                      <Button variant="ghost" size="sm" className="text-violet-600 h-6">
                        + Add Voice
                      </Button>
                    </Link>
                  </div>
                  <Select value={newAgent.voice_id} onValueChange={(value) => {
                    const allVoices = [
                      ...availableVoices.voices.imported,
                      ...availableVoices.voices.elevenlabs,
                      ...availableVoices.voices.openai
                    ];
                    const voice = allVoices.find(v => v.voice_id === value);
                    setNewAgent({
                      ...newAgent, 
                      voice_id: value,
                      voice_name: voice?.name || value,
                      voice_provider: voice?.provider || newAgent.voice_provider,
                      accent: voice?.labels?.accent || voice?.accent || 'american',
                      gender: voice?.labels?.gender || voice?.gender || 'female'
                    });
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a voice" />
                    </SelectTrigger>
                    <SelectContent className="max-h-80">
                      {/* OpenAI Voices */}
                      {newAgent.voice_provider === 'openai' && availableVoices.voices.openai.length > 0 && (
                        <>
                          {availableVoices.voices.openai.map(voice => (
                            <SelectItem key={`openai-${voice.voice_id}`} value={voice.voice_id}>
                              {voice.name} {voice.description && `- ${voice.description}`}
                            </SelectItem>
                          ))}
                        </>
                      )}

                      {/* Imported Voices for selected provider */}
                      {availableVoices.voices.imported.filter(v => v.provider === newAgent.voice_provider).length > 0 && (
                        <>
                          <div className="px-2 py-1.5 text-xs font-semibold text-slate-500">My Imported Voices</div>
                          {availableVoices.voices.imported.filter(v => v.provider === newAgent.voice_provider).map(voice => (
                            <SelectItem key={`imported-${voice.id}`} value={voice.voice_id}>
                              {voice.name}
                            </SelectItem>
                          ))}
                        </>
                      )}

                      {/* ElevenLabs Library */}
                      {newAgent.voice_provider === 'elevenlabs' && availableVoices.voices.elevenlabs.length > 0 && (
                        <>
                          {availableVoices.voices.imported.filter(v => v.provider === 'elevenlabs').length > 0 && (
                            <div className="px-2 py-1.5 text-xs font-semibold text-slate-500">ElevenLabs Library</div>
                          )}
                          {availableVoices.voices.elevenlabs.map(voice => (
                            <SelectItem key={`11labs-${voice.voice_id}`} value={voice.voice_id}>
                              {voice.name} {voice.labels?.accent && `- ${voice.labels.accent}`}
                            </SelectItem>
                          ))}
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Language</Label>
                  <Select value={newAgent.language} onValueChange={(value) => setNewAgent({...newAgent, language: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="multilingual">Multilingual (Auto-detect)</SelectItem>
                      <SelectItem value="en-US">English (US)</SelectItem>
                      <SelectItem value="en-GB">English (UK)</SelectItem>
                      <SelectItem value="es">Spanish</SelectItem>
                      <SelectItem value="fr">French</SelectItem>
                      <SelectItem value="de">German</SelectItem>
                      <SelectItem value="pt">Portuguese</SelectItem>
                      <SelectItem value="it">Italian</SelectItem>
                      <SelectItem value="zh">Mandarin</SelectItem>
                      <SelectItem value="ja">Japanese</SelectItem>
                      <SelectItem value="ko">Korean</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Conversation Tone</Label>
                <Select value={newAgent.tone} onValueChange={(value) => setNewAgent({...newAgent, tone: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="friendly">Friendly</SelectItem>
                    <SelectItem value="formal">Formal</SelectItem>
                    <SelectItem value="casual">Casual</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Greeting Message <span className="text-red-500">*</span></Label>
                <Textarea
                  value={newAgent.greeting}
                  onChange={(e) => setNewAgent({...newAgent, greeting: e.target.value})}
                  placeholder="Hi! Thanks for calling [Business Name]. How can I help you today?"
                  rows={3}
                />
                <p className="text-xs text-slate-500">This is the first thing the agent says when the call connects.</p>
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button 
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
                  onClick={() => createAgentMutation.mutate(newAgent)}
                  disabled={!newAgent.name || !newAgent.role}
                >
                  <Save className="w-4 h-4 mr-2" />
                  Create Agent
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}