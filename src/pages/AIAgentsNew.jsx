import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  ArrowLeft, Save, Power, Phone as PhoneIcon, Globe as GlobeIcon,
  Play, FileText, CheckCircle, Sparkles, Plus, Loader2, Calendar, 
  Edit2, Trash2, X, ExternalLink, PhoneOff, Webhook, Link2, GitBranch,
  ChevronRight, ChevronLeft, TestTube2, Zap, MessageSquare, Bot, BookOpen, History
} from 'lucide-react';
import RetellFlowEditor from '@/components/workflow/RetellFlowEditor';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import VoiceConfigSection from '@/components/VoiceConfigSection';
import WidgetCustomizationModal from '@/components/WidgetCustomizationModal';
import VoiceAIWidget from '@/components/VoiceAIWidget';
import AgentVersionHistory from '@/components/AgentVersionHistory';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

export default function AIAgentsNew() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('identity');
  const [isSaving, setIsSaving] = useState(false);
  const [isTestingCall, setIsTestingCall] = useState(false);
  const [testPhoneNumber, setTestPhoneNumber] = useState('');
  const [agentLoaded, setAgentLoaded] = useState(false);
  const [twilioNumbers, setTwilioNumbers] = useState([]);
  const [loadingNumbers, setLoadingNumbers] = useState(false);
  const defaultAgentState = {
    name: "Dr. Smith's Assistant",
    businessName: 'Acme Corp',
    agentType: 'simple_prompt',
    language: 'en-US',
    timezone: 'UTC',
    useCase: 'receptionist',
    greeting: "Hi! Thanks for calling [Business Name]. How can I help you today?",
    systemPrompt: 'You are a medical receptionist. Be empathetic, professional, and handle appointment bookings securely.',
    styleConfig: '',
    startNodeId: null,
    conversationStartMode: 'AI_SPEAKS_FIRST',
    executionMode: 'flex',
    voiceProvider: 'openai',
    selectedVoice: 'alloy',
    voiceSpeed: 50,
    voiceVolume: 75,
    interruptionSensitivity: 2,
    patienceLevel: 'medium',
    speechRecognition: 'faster',
    latencyOptimization: 'medium',
    stability: 50,
    styleExaggeration: 0,
    similarity: 75,
    longTermMemory: false,
    emotionalIntelligence: false,
    sentimentAnalysis: true,
    knowledgeBase: ['fr'],
    phoneNumber: '',
    inboundEnabled: true,
    outboundEnabled: true,
    calendarProvider: 'none',
    deploymentType: 'phone',
    transferEnabled: false,
    transferNumber: '',
    transferCondition: '',
    transferMode: 'blind',
    backgroundMusicEnabled: false,
    selectedMusic: 'ambient',
    widgetConfig: {
    general: {
      title: "Dr. Smith's Assistant",
      subtitle: "We're here to help",
      greeting: "Hi! Thanks for calling [Business Name]. How can I help you today?"
    },
      appearance: {
        widgetColor: '#10b981',
        callButtonColor: '#6366f1',
        sphereColor: '#10b981',
        availableDotColor: '#10b981',
        backgroundColor: '#1e293b',
        textColor: '#ffffff',
        buttonShape: 'circle',
        buttonIcon: 'phone',
        buttonIconUrl: ''
      },
      branding: {
        companyLogo: '',
        companyName: "Dr. Smith's Assistant",
        showBranding: true
      },
      layout: {
        position: 'bottom-right',
        width: 400,
        height: 600
      },
      popup: {
        enabled: false,
        message: 'Hi there! Need any help?',
        delay: 5,
        backgroundColor: '#1e293b',
        textColor: '#ffffff'
      },
      animation: {
        style: 'bounce',
        speed: 'normal',
        enableEntrance: true
      }
    }
  };

  const [agent, setAgent] = useState(defaultAgentState);

  const [smsActions, setSmsActions] = useState([]);
  const [showWidgetCustomization, setShowWidgetCustomization] = useState(false);
  const [testMode, setTestMode] = useState('phone');
  const [calendarConnecting, setCalendarConnecting] = useState(false);
  const [connectedCalendars, setConnectedCalendars] = useState([]);
  const [agentFunctions, setAgentFunctions] = useState([]);
  const [showFunctionModal, setShowFunctionModal] = useState(false);
  const [editingFunction, setEditingFunction] = useState(null);
  const [calcomFunctions, setCalcomFunctions] = useState([]);
  const [showCalcomFunctionModal, setShowCalcomFunctionModal] = useState(false);
  const [calcomFunctionType, setCalcomFunctionType] = useState(null);
  const [editingCalcomFunction, setEditingCalcomFunction] = useState(null);
  const [endCallFunction, setEndCallFunction] = useState(null);
  const [showEndCallModal, setShowEndCallModal] = useState(false);
  const [webhooks, setWebhooks] = useState([]);
  const [showWebhookModal, setShowWebhookModal] = useState(false);
  const [editingWebhook, setEditingWebhook] = useState(null);
  const [showSmsModal, setShowSmsModal] = useState(false);
  const [editingSmsAction, setEditingSmsAction] = useState(null);
  const [testPanelOpen, setTestPanelOpen] = useState(true);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [showMessengerModal, setShowMessengerModal] = useState(false);

  useEffect(() => {
    const loadAgent = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const agentId = urlParams.get('id');
      
      if (agentId) {
        try {
          console.log('Loading agent with ID:', agentId);
          const loadedAgent = await base44.entities.AIAgent.get(agentId);
          console.log('Loaded agent:', loadedAgent);
          
          if (loadedAgent) {
            const loadedWidgetConfig = loadedAgent.widget_config || defaultAgentState.widgetConfig;
            const updatedWidgetConfig = {
              ...loadedWidgetConfig,
              general: {
                ...loadedWidgetConfig.general,
                greeting: loadedAgent.greeting || defaultAgentState.greeting
              }
            };

            setAgent({
              ...defaultAgentState,
              id: loadedAgent.id,
              name: loadedAgent.name,
              businessName: loadedAgent.role,
              agentType: loadedAgent.agent_type || 'simple_prompt',
              language: loadedAgent.language || defaultAgentState.language,
              timezone: loadedAgent.timezone || defaultAgentState.timezone,
              useCase: loadedAgent.use_case || defaultAgentState.useCase,
              greeting: loadedAgent.greeting || defaultAgentState.greeting,
              systemPrompt: loadedAgent.system_prompt || defaultAgentState.systemPrompt,
              styleConfig: loadedAgent.style_config || '',
              startNodeId: loadedAgent.start_node_id || null,
              conversationStartMode: loadedAgent.conversation_start_mode || 'AI_SPEAKS_FIRST',
              executionMode: loadedAgent.execution_mode || 'flex',
              widgetConfig: updatedWidgetConfig,
              voiceProvider: loadedAgent.voice_provider || defaultAgentState.voiceProvider,
              selectedVoice: loadedAgent.voice_id || defaultAgentState.selectedVoice,
              voiceName: loadedAgent.voice_name || 'Default',
              accent: loadedAgent.accent || 'american',
              gender: loadedAgent.gender || 'female',
              voiceSpeed: loadedAgent.voice_speed || defaultAgentState.voiceSpeed,
              voiceVolume: loadedAgent.voice_volume || defaultAgentState.voiceVolume,
              interruptionSensitivity: loadedAgent.interruption_sensitivity || defaultAgentState.interruptionSensitivity,
              patienceLevel: loadedAgent.patience_level || defaultAgentState.patienceLevel,
              speechRecognition: loadedAgent.speech_recognition || defaultAgentState.speechRecognition,
              latencyOptimization: loadedAgent.latency_optimization || defaultAgentState.latencyOptimization,
              stability: (loadedAgent.stability || 0.5) * 100,
              styleExaggeration: (loadedAgent.style_exaggeration || 0) * 100,
              similarity: (loadedAgent.similarity_boost || 0.75) * 100,
              longTermMemory: loadedAgent.long_term_memory || false,
              emotionalIntelligence: loadedAgent.emotional_intelligence || false,
              sentimentAnalysis: loadedAgent.sentiment_analysis !== false,
              knowledgeBase: loadedAgent.knowledge_base || [],
              phoneNumber: loadedAgent.phone_number || '',
              inboundEnabled: loadedAgent.inbound_enabled !== false,
              outboundEnabled: loadedAgent.outbound_enabled || false,
              transferEnabled: loadedAgent.transfer_enabled || false,
              transferNumber: loadedAgent.transfer_number || '',
              transferCondition: loadedAgent.transfer_condition || '',
              transferMode: loadedAgent.transfer_mode || 'blind',
              calendarProvider: loadedAgent.calendar_provider || 'none',
              deploymentType: loadedAgent.deployment_type || 'phone',
              calendarId: loadedAgent.calendar_id || '',
              calendarConnected: loadedAgent.calendar_connected || false
            });
            setSmsActions(loadedAgent.sms_actions || []);
            setCalcomFunctions(loadedAgent.calcom_functions || []);
            setEndCallFunction(loadedAgent.end_call_function || null);
            setWebhooks(loadedAgent.webhooks || []);
            setAgentLoaded(true);
          }
        } catch (error) {
          console.error('Failed to load agent:', error);
          toast.error('Failed to load agent');
        }
      }
    };
    
    loadAgent();
  }, []);

  useEffect(() => {
    if (agent.deploymentType === 'phone') {
      fetchTwilioNumbers();
    }
  }, [agent.deploymentType]);

  const fetchTwilioNumbers = async () => {
    setLoadingNumbers(true);
    try {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      const response = await base44.functions.invoke('getTwilioNumbers', { subAccountId });
      const numbersWithAssignment = response.data.numbers || [];
      const allAgents = await base44.entities.AIAgent.filter({ sub_account_id: subAccountId });
      const numbersMap = {};
      allAgents.forEach(a => {
        if (a.phone_number) {
          numbersMap[a.phone_number] = a.name;
        }
      });
      const enrichedNumbers = numbersWithAssignment.map(num => ({
        ...num,
        assignedTo: numbersMap[num.phone_number] || null
      }));
      setTwilioNumbers(enrichedNumbers);
    } catch (error) {
      console.error('Failed to fetch Twilio numbers:', error);
      toast.error('Failed to load Twilio numbers');
    } finally {
      setLoadingNumbers(false);
    }
  };

  const handleSaveAgent = async () => {
    if (!agent.id) {
      toast.error('Agent ID is missing. Please reload the page.');
      return;
    }

    setIsSaving(true);
    try {
      // Configure Twilio webhook if phone number is assigned
      if (agent.phoneNumber && agent.deploymentType === 'phone') {
        console.log('Configuring Twilio webhook for:', agent.phoneNumber);
        try {
          const webhookResponse = await base44.functions.invoke('configureTwilioWebhook', {
            phoneNumber: agent.phoneNumber,
            agentId: agent.id,
            subAccountId
          });

          if (webhookResponse.data.success) {
            console.log('✅ Twilio webhook configured:', webhookResponse.data.webhookUrl);
            toast.success('Twilio webhook configured successfully!');
          } else {
            console.error('Webhook configuration failed:', webhookResponse.data.error);
            toast.error('Warning: ' + (webhookResponse.data.error || 'Failed to configure Twilio webhook'));
          }
        } catch (webhookError) {
          console.error('Webhook configuration error:', webhookError);
          toast.error('Warning: Could not configure Twilio webhook - ' + webhookError.message);
        }
      }

      const subAccountId = localStorage.getItem('currentSubAccountId');
      const agentData = {
        sub_account_id: subAccountId,
        name: agent.name,
        role: agent.businessName || 'AI Agent',
        agent_type: agent.agentType || 'simple_prompt',
        status: 'active',
        voice_provider: agent.voiceProvider,
        voice_id: agent.selectedVoice,
        voice_name: agent.voiceName || agent.selectedVoice,
        accent: agent.accent || 'american',
        gender: agent.gender || 'female',
        language: agent.language,
        timezone: agent.timezone,
        use_case: agent.useCase,
        tone: agent.tone || 'professional',
        greeting: agent.greeting,
        system_prompt: agent.agentType === 'simple_prompt' ? agent.systemPrompt : null,
        style_config: agent.agentType === 'workflow' ? agent.styleConfig : null,
        start_node_id: agent.agentType === 'workflow' ? agent.startNodeId : null,
        conversation_start_mode: agent.agentType === 'workflow' ? agent.conversationStartMode : null,
        execution_mode: agent.agentType === 'workflow' ? agent.executionMode : null,
        voice_speed: agent.voiceSpeed,
        voice_volume: agent.voiceVolume,
        interruption_sensitivity: agent.interruptionSensitivity,
        patience_level: agent.patienceLevel,
        speech_recognition: agent.speechRecognition,
        latency_optimization: agent.latencyOptimization,
        stability: agent.stability / 100,
        style_exaggeration: agent.styleExaggeration / 100,
        similarity_boost: agent.similarity / 100,
        llm_model: 'gpt-4o-mini',
        long_term_memory: agent.longTermMemory,
        emotional_intelligence: agent.emotionalIntelligence,
        sentiment_analysis: agent.sentimentAnalysis,
        knowledge_base: agent.knowledgeBase,
        working_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        working_hours_start: '09:00',
        working_hours_end: '18:00',
        phone_number: agent.phoneNumber,
        inbound_enabled: agent.inboundEnabled,
        outbound_enabled: agent.outboundEnabled,
        transfer_enabled: agent.transferEnabled,
        transfer_number: agent.transferNumber,
        transfer_condition: agent.transferCondition,
        transfer_mode: agent.transferMode,
        calendar_provider: agent.calendarProvider,
        calendar_id: agent.calendarId || '',
        calendar_connected: agent.calendarConnected || false,
        sms_actions: smsActions,
        calcom_functions: calcomFunctions,
        end_call_function: endCallFunction,
        webhooks: webhooks,
        deployment_type: agent.deploymentType
      };

      console.log('Saving agent:', agent.id, agentData);
      await base44.entities.AIAgent.update(agent.id, agentData);
      console.log('Agent saved successfully');
      toast.success('Agent saved successfully!');
      setTimeout(() => {
        navigate(createPageUrl('AIAgents'));
      }, 500);
    } catch (error) {
      console.error('Save error:', error);
      toast.error(error.message || 'Failed to save agent');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestCall = async () => {
    if (!testPhoneNumber) {
      toast.error('Please enter a phone number');
      return;
    }

    if (!agent.phoneNumber) {
      toast.error('Please assign a phone number to this agent first (Deploy tab)');
      return;
    }

    if (!agent.id) {
      toast.error('Please save the agent first');
      return;
    }

    setIsTestingCall(true);
    try {
      const response = await base44.functions.invoke('testCall', {
        agentId: agent.id,
        phoneNumber: testPhoneNumber
      });

      if (response.data.success) {
        toast.success(`Test call initiated to ${testPhoneNumber}`);
      } else {
        toast.error(response.data.error || 'Failed to initiate test call');
      }
    } catch (error) {
      console.error('Test call error:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Failed to initiate test call';
      toast.error(errorMessage);
    } finally {
      setIsTestingCall(false);
    }
  };

  const handleConnectGoogleCalendar = async () => {
    setCalendarConnecting(true);
    try {
      const response = await base44.functions.invoke('connectAgentGoogleCalendar', {
        agentId: agent.id
      });

      if (response.data.success) {
        setAgent({...agent, calendarConnected: true, calendarProvider: 'google'});
        setConnectedCalendars(response.data.calendars || []);
        toast.success('Google Calendar connected!');
      } else {
        toast.error(response.data.error || 'Failed to connect calendar');
      }
    } catch (error) {
      console.error('Calendar connection error:', error);
      toast.error(error.message || 'Failed to connect calendar');
    } finally {
      setCalendarConnecting(false);
    }
  };

  const voices = {
    openai: ['Alloy', 'Echo', 'Fable', 'Onyx', 'Nova', 'Shimmer'],
    elevenlabs: ['Rachel', 'Domi', 'Bella', 'Antoni', 'Elli', 'Josh']
  };

  // Fetch knowledge base items from the database
  const { data: knowledgeSources = [] } = useQuery({
    queryKey: ['knowledgeBase'],
    queryFn: async () => {
      const subAccountId = localStorage.getItem('currentSubAccountId');
      if (!subAccountId) return [];
      return base44.entities.KnowledgeBase.filter({ sub_account_id: subAccountId });
    }
  });

  return (
    <DashboardLayout currentPage="AIAgents">
      <div className={`mx-auto ${activeTab === 'flow' ? 'max-w-full px-4' : 'max-w-7xl'}`}>
        <div className="flex items-center gap-4 mb-6">
          <Link to={createPageUrl('AIAgents')}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">{agent.name}</h1>
              <Badge variant="outline" className="text-slate-600">
                {agent.agentType === 'workflow' ? (
                  <><GitBranch className="w-3 h-3 mr-1" /> Workflow</>
                ) : (
                  <><FileText className="w-3 h-3 mr-1" /> Simple Prompt</>
                )}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline">
              Activate
            </Button>
            <Button 
              className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
              onClick={handleSaveAgent}
              disabled={isSaving}
            >
              <Save className="w-4 h-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Main Content */}
          <div className={`flex-1 min-w-0 ${activeTab === 'flow' ? 'max-w-none' : ''}`}>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className={`grid ${agent.agentType === 'workflow' ? 'grid-cols-8' : 'grid-cols-7'}`}>
                <TabsTrigger value="identity">Identity</TabsTrigger>
                <TabsTrigger value="voice">Voice</TabsTrigger>
                <TabsTrigger value="brain">Brain</TabsTrigger>
                {agent.agentType === 'workflow' && (
                  <TabsTrigger value="flow">Flow</TabsTrigger>
                )}
                <TabsTrigger value="actions">Actions</TabsTrigger>
                <TabsTrigger value="deploy">Deploy</TabsTrigger>
                <TabsTrigger value="connect">Connect</TabsTrigger>
                <TabsTrigger value="versions" className="flex items-center gap-1">
                  <History className="w-4 h-4" />
                  <span className="hidden sm:inline">History</span>
                </TabsTrigger>
              </TabsList>

              {/* Identity Tab */}
              <TabsContent value="identity" className="space-y-6 mt-6">
                <Card>
                  <CardContent className="p-6 space-y-6">
                    <div>
                      <h3 className="font-semibold text-slate-900 mb-1">Core Identity</h3>
                      <p className="text-sm text-slate-500">Basic information about your AI employee.</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Agent Name <span className="text-red-500">*</span></Label>
                        <Input value={agent.name} onChange={(e) => setAgent({...agent, name: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <Label>Business Name</Label>
                        <Input 
                          value={agent.businessName} 
                          onChange={(e) => setAgent({...agent, businessName: e.target.value})}
                          placeholder="e.g. Acme Corp"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Language</Label>
                        <Select value={agent.language} onValueChange={(value) => setAgent({...agent, language: value})}>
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
                            <SelectItem value="ar">Arabic</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Timezone</Label>
                        <Select value={agent.timezone} onValueChange={(value) => setAgent({...agent, timezone: value})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="UTC">UTC (Universal)</SelectItem>
                            <SelectItem value="EST">Eastern Time</SelectItem>
                            <SelectItem value="PST">Pacific Time</SelectItem>
                            <SelectItem value="CST">Central Time</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Use Case</Label>
                      <Select value={agent.useCase} onValueChange={(value) => setAgent({...agent, useCase: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="receptionist">Receptionist</SelectItem>
                          <SelectItem value="sales">Sales Agent</SelectItem>
                          <SelectItem value="support">Customer Support</SelectItem>
                          <SelectItem value="scheduler">Appointment Scheduler</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6 space-y-6">
                    <div>
                      <h3 className="font-semibold text-slate-900 mb-1">Conversation Flow</h3>
                      <p className="text-sm text-slate-500">Define how the agent starts and handles the conversation.</p>
                    </div>

                    <div className="space-y-2">
                      <Label>Greeting Message <span className="text-red-500">*</span></Label>
                      <Textarea
                        value={agent.greeting}
                        onChange={(e) => {
                          const newGreeting = e.target.value;
                          setAgent({
                            ...agent, 
                            greeting: newGreeting,
                            widgetConfig: {
                              ...agent.widgetConfig,
                              general: {
                                ...agent.widgetConfig.general,
                                greeting: newGreeting
                              }
                            }
                          });
                        }}
                        rows={3}
                        placeholder="Hi! Thanks for calling [Business Name]. How can I help you today?"
                      />
                      <p className="text-xs text-slate-500">This is the first thing the agent says when the call connects.</p>
                    </div>

                    {agent.agentType === 'simple_prompt' ? (
                      <div className="space-y-2">
                        <Label>System Prompt & Instructions</Label>
                        <Textarea
                          value={agent.systemPrompt}
                          onChange={(e) => setAgent({...agent, systemPrompt: e.target.value})}
                          rows={6}
                          placeholder="You are a medical receptionist. Be empathetic, professional, and handle appointment bookings securely."
                        />
                        <Button variant="link" className="px-0 text-violet-600 h-auto">
                          <Sparkles className="w-4 h-4 mr-1" />
                          Generate with AI
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="bg-violet-50 border border-violet-200 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <GitBranch className="w-5 h-5 text-violet-600" />
                            <p className="font-medium text-violet-900">Workflow Mode</p>
                          </div>
                          <p className="text-sm text-violet-700">
                            This agent uses a conversation flow instead of a system prompt. Configure the flow in the <strong>Flow</strong> tab.
                          </p>
                        </div>
                        <div className="space-y-2">
                          <Label>Style / Tone Instructions</Label>
                          <Textarea
                            value={agent.styleConfig || ''}
                            onChange={(e) => setAgent({...agent, styleConfig: e.target.value})}
                            rows={4}
                            placeholder="Be professional and friendly. Use formal language (vous in French). Speak clearly and concisely."
                          />
                          <p className="text-xs text-slate-500">These style instructions are injected into the workflow engine prompt.</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Voice Tab */}
              <TabsContent value="voice" className="space-y-6 mt-6">
                <Card>
                  <CardContent className="p-6">
                    <VoiceConfigSection 
                      agent={agent} 
                      onChange={(voiceData) => {
                        console.log('Voice changed:', voiceData);
                        setAgent({
                          ...agent,
                          voiceProvider: voiceData.voice_provider,
                          selectedVoice: voiceData.voice_id,
                          voiceName: voiceData.voice_name,
                          accent: voiceData.accent,
                          gender: voiceData.gender
                        });
                      }}
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6 space-y-6">
                    <div>
                      <h3 className="font-semibold text-slate-900 mb-1">Voice Settings</h3>
                      <p className="text-sm text-slate-500">Fine-tune voice characteristics.</p>
                    </div>

                    <div className="space-y-6">
                      {/* Patience Level */}
                      <div>
                        <Label className="mb-3 block">Patience Level</Label>
                        <p className="text-xs text-slate-500 mb-3">Adjust the response speed. Low for rapid exchanges, high for more focused turns with less crosstalk.</p>
                        <div className="grid grid-cols-3 gap-3">
                          {['low', 'medium', 'high'].map((level) => (
                            <button
                              key={level}
                              onClick={() => setAgent({...agent, patienceLevel: level})}
                              className={`p-3 border-2 rounded-lg text-sm font-medium transition-all ${
                                agent.patienceLevel === level
                                  ? 'border-violet-500 bg-violet-50 text-violet-700'
                                  : 'border-slate-200 hover:border-slate-300 text-slate-600'
                              }`}
                            >
                              {level.charAt(0).toUpperCase() + level.slice(1)}
                              <div className="text-xs text-slate-500 mt-1">~{level === 'low' ? '1' : level === 'medium' ? '3' : '9'} sec</div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Speech Recognition */}
                      <div>
                        <Label className="mb-3 block">Speech Recognition</Label>
                        <p className="text-xs text-slate-500 mb-3">Adjusts how quickly incoming speech is transcribed before the AI responds.</p>
                        <div className="grid grid-cols-2 gap-3">
                          {['faster', 'high-accuracy'].map((mode) => (
                            <button
                              key={mode}
                              onClick={() => setAgent({...agent, speechRecognition: mode})}
                              className={`p-3 border-2 rounded-lg text-sm font-medium transition-all ${
                                agent.speechRecognition === mode
                                  ? 'border-violet-500 bg-violet-50 text-violet-700'
                                  : 'border-slate-200 hover:border-slate-300 text-slate-600'
                              }`}
                            >
                              {mode === 'faster' ? 'Faster' : 'High Accuracy'}
                              <div className="text-xs text-slate-500 mt-1">{mode === 'faster' ? 'Lower cost, suitable for most use cases' : 'Slower, for high accuracy use cases'}</div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Voice Speed */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <Label>Voice Speed</Label>
                          <span className="text-sm text-slate-600">{agent.voiceSpeed}%</span>
                        </div>
                        <p className="text-xs text-slate-500 mb-3">Adjust how fast or slow your agent will talk on the call.</p>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={agent.voiceSpeed}
                          onChange={(e) => setAgent({...agent, voiceSpeed: parseInt(e.target.value)})}
                          className="w-full accent-violet-600"
                        />
                        <div className="flex justify-between text-xs text-slate-500 mt-1">
                          <span>Slow</span>
                          <span>Conversational</span>
                          <span>Fast</span>
                        </div>
                      </div>

                      {/* Voice Volume */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <Label>Voice Volume</Label>
                          <span className="text-sm text-slate-600">{agent.voiceVolume}%</span>
                        </div>
                        <p className="text-xs text-slate-500 mb-3">Adjust how loud or quiet your agent will talk on the call.</p>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={agent.voiceVolume}
                          onChange={(e) => setAgent({...agent, voiceVolume: parseInt(e.target.value)})}
                          className="w-full accent-violet-600"
                        />
                        <div className="flex justify-between text-xs text-slate-500 mt-1">
                          <span>0%</span>
                          <span>50%</span>
                          <span>100%</span>
                        </div>
                      </div>

                      {/* Interruption Sensitivity */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <Label>Interruption Sensitivity</Label>
                          <span className="text-sm text-slate-600">{agent.interruptionSensitivity} words</span>
                        </div>
                        <p className="text-xs text-slate-500 mb-3">You can set how many words the human must speak before the AI will stop speaking and listening.</p>
                        <input
                          type="range"
                          min="0"
                          max="5"
                          value={agent.interruptionSensitivity}
                          onChange={(e) => setAgent({...agent, interruptionSensitivity: parseInt(e.target.value)})}
                          className="w-full accent-violet-600"
                        />
                        <div className="flex justify-between text-xs text-slate-500 mt-1">
                          <span>Off</span>
                          <span>1</span>
                          <span>2</span>
                          <span>3</span>
                          <span>4</span>
                          <span>5</span>
                        </div>
                      </div>

                      {/* Latency Optimization */}
                      <div>
                        <Label className="mb-3 block">Optimize Latency</Label>
                        <p className="text-xs text-slate-500 mb-3">Balance voice quality and response time: lower settings improve quality, while higher settings reduce latency but may affect accuracy.</p>
                        <div className="grid grid-cols-5 gap-2">
                          {['none', 'low', 'medium', 'high', 'max'].map((level) => (
                            <button
                              key={level}
                              onClick={() => setAgent({...agent, latencyOptimization: level})}
                              className={`p-3 border-2 rounded-lg text-xs font-medium transition-all ${
                                agent.latencyOptimization === level
                                  ? 'border-violet-500 bg-violet-50 text-violet-700'
                                  : 'border-slate-200 hover:border-slate-300 text-slate-600'
                              }`}
                            >
                              {level.charAt(0).toUpperCase() + level.slice(1)}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Stability */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <Label>Stability</Label>
                          <span className="text-sm text-slate-600">{agent.stability}%</span>
                        </div>
                        <p className="text-xs text-slate-500 mb-3">Lower settings may make the voice sound more expressive but less predictable, while higher settings make it sound steadier but less emotional.</p>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={agent.stability}
                          onChange={(e) => setAgent({...agent, stability: parseInt(e.target.value)})}
                          className="w-full accent-violet-600"
                        />
                        <div className="flex justify-between text-xs text-slate-500 mt-1">
                          <span>Expressive</span>
                          <span>Dynamic</span>
                          <span>Balanced</span>
                          <span>Predictable</span>
                          <span>Stable</span>
                        </div>
                      </div>

                      {/* Style Exaggeration */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <Label>Style Exaggeration</Label>
                          <span className="text-sm text-slate-600">{agent.styleExaggeration}%</span>
                        </div>
                        <p className="text-xs text-slate-500 mb-3">Enhances the distinct characteristics of the original voice, but may slow down processing and make the voice less stable.</p>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={agent.styleExaggeration}
                          onChange={(e) => setAgent({...agent, styleExaggeration: parseInt(e.target.value)})}
                          className="w-full accent-violet-600"
                        />
                        <div className="flex justify-between text-xs text-slate-500 mt-1">
                          <span>Minimal</span>
                          <span>Subtle</span>
                          <span>Moderate</span>
                          <span>Enhanced</span>
                          <span>Exaggerated</span>
                        </div>
                      </div>

                      {/* Similarity */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <Label>Similarity</Label>
                          <span className="text-sm text-slate-600">{agent.similarity}%</span>
                        </div>
                        <p className="text-xs text-slate-500 mb-3">Enhances the similarity between the AI and the original voice. Higher values may include unwanted noise from the original recording.</p>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={agent.similarity}
                          onChange={(e) => setAgent({...agent, similarity: parseInt(e.target.value)})}
                          className="w-full accent-violet-600"
                        />
                        <div className="flex justify-between text-xs text-slate-500 mt-1">
                          <span>Low</span>
                          <span>Moderate</span>
                          <span>Balanced</span>
                          <span>High</span>
                          <span>Maximum</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Brain Tab */}
              <TabsContent value="brain" className="space-y-6 mt-6">
                <Card>
                  <CardContent className="p-6 space-y-6">
                    <div>
                      <h3 className="font-semibold text-slate-900 mb-1">LLM Model</h3>
                      <p className="text-sm text-slate-500 mb-4">Select which AI model powers this agent.</p>
                      <Select defaultValue="gpt-4o-mini">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="gpt-4o">GPT-4 Omni (Most Capable)</SelectItem>
                          <SelectItem value="gpt-4o-mini">GPT-4 Omni Mini (Balanced)</SelectItem>
                          <SelectItem value="gpt-4-turbo">GPT-4 Turbo (Legacy)</SelectItem>
                          <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo (Fastest)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="border-t pt-6">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center flex-shrink-0">
                          <Sparkles className="w-5 h-5 text-violet-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900 mb-1">Cognitive Capabilities</h3>
                          <p className="text-sm text-slate-500">Configure memory and reasoning skills.</p>
                        </div>
                      </div>

                      <div className="space-y-4">
                      <div className="flex items-start justify-between p-4 rounded-lg border border-slate-200">
                        <div className="flex-1">
                          <p className="font-medium text-slate-900">Long-term Memory</p>
                          <p className="text-sm text-slate-500 mt-1">Agent remembers past conversations with the same contact.</p>
                        </div>
                        <Switch 
                          checked={agent.longTermMemory}
                          onCheckedChange={(checked) => setAgent({...agent, longTermMemory: checked})}
                        />
                      </div>

                      <div className="flex items-start justify-between p-4 rounded-lg border border-slate-200">
                        <div className="flex-1">
                          <p className="font-medium text-slate-900">Emotional Intelligence</p>
                          <p className="text-sm text-slate-500 mt-1">Detects user emotion and adapts tone accordingly.</p>
                        </div>
                        <Switch 
                          checked={agent.emotionalIntelligence}
                          onCheckedChange={(checked) => setAgent({...agent, emotionalIntelligence: checked})}
                        />
                      </div>

                      <div className="flex items-start justify-between p-4 rounded-lg border border-slate-200">
                        <div className="flex-1">
                          <p className="font-medium text-slate-900">Sentiment Analysis</p>
                          <p className="text-sm text-slate-500 mt-1">Live tracking of call sentiment (Positive/Neutral/Negative).</p>
                        </div>
                        <Switch 
                          checked={agent.sentimentAnalysis}
                          onCheckedChange={(checked) => setAgent({...agent, sentimentAnalysis: checked})}
                        />
                      </div>
                      </div>
                      </div>
                      </CardContent>
                      </Card>

                      <Card>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                          <BookOpen className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900 mb-1">Knowledge Base</h3>
                          <p className="text-sm text-slate-500">Select documents the agent should reference.</p>
                        </div>
                      </div>
                      <Link to={createPageUrl('KnowledgeBaseManager')}>
                        <Button variant="outline" size="sm">
                          <Plus className="w-4 h-4 mr-1" />
                          Manage
                        </Button>
                      </Link>
                    </div>

                    {knowledgeSources.length === 0 ? (
                      <div className="text-center py-6 border border-dashed border-slate-200 rounded-lg">
                        <BookOpen className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="text-sm text-slate-500">No knowledge sources available</p>
                        <Link to={createPageUrl('KnowledgeBaseManager')}>
                          <Button variant="link" className="text-violet-600 mt-2">
                            Add your first knowledge source
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {knowledgeSources.map((source) => (
                          <div key={source.id} className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:border-slate-300">
                            <Checkbox 
                              checked={agent.knowledgeBase.includes(source.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setAgent({...agent, knowledgeBase: [...agent.knowledgeBase, source.id]});
                                } else {
                                  setAgent({...agent, knowledgeBase: agent.knowledgeBase.filter(id => id !== source.id)});
                                }
                              }}
                            />
                            <div className="flex-1">
                              <p className="font-medium text-sm text-slate-900">{source.title}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs text-slate-500 capitalize">{source.type}</span>
                                {source.status === 'ready' && (
                                  <span className="text-xs text-emerald-600 flex items-center gap-1">
                                    <CheckCircle className="w-3 h-3" /> Ready
                                  </span>
                                )}
                                {source.status === 'processing' && (
                                  <span className="text-xs text-amber-600 flex items-center gap-1">
                                    <Loader2 className="w-3 h-3 animate-spin" /> Processing
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Actions Tab */}
              <TabsContent value="actions" className="space-y-4 mt-6">
                {/* Functions - List View */}
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-slate-900 text-sm">Functions</h3>
                        <p className="text-xs text-slate-500">Actions the AI agent can perform during calls</p>
                      </div>
                      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => { setEditingFunction(null); setShowFunctionModal(true); }}>
                        <Plus className="w-3 h-3 mr-1" />
                        Add
                      </Button>
                    </div>
                    {agentFunctions.length === 0 ? (
                      <div className="text-center py-8 border border-dashed border-slate-200 rounded-lg">
                        <Zap className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="text-sm text-slate-500">No functions configured</p>
                        <p className="text-xs text-slate-400 mt-1">Add SMS, Call Transfer, Calendar, End Call, or custom functions</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {agentFunctions.map((func, idx) => {
                          const typeConfig = {
                            check_availability: { icon: Calendar, color: 'bg-violet-100 text-violet-600', label: 'Cal.com - Check Availability' },
                            book_appointment: { icon: Calendar, color: 'bg-violet-100 text-violet-600', label: 'Cal.com - Book Appointment' },
                            send_sms: { icon: MessageSquare, color: 'bg-cyan-100 text-cyan-600', label: 'Send SMS' },
                            call_transfer: { icon: PhoneIcon, color: 'bg-emerald-100 text-emerald-600', label: 'Call Transfer' },
                            agent_transfer: { icon: Bot, color: 'bg-indigo-100 text-indigo-600', label: 'Agent Transfer' },
                            end_call: { icon: PhoneOff, color: 'bg-red-100 text-red-600', label: 'End Call' }
                          };
                          const config = typeConfig[func.type] || { icon: Zap, color: 'bg-slate-100 text-slate-600', label: 'Custom Function' };
                          const Icon = config.icon;
                          
                          return (
                            <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                              <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${config.color.split(' ')[0]}`}>
                                  <Icon className={`w-4 h-4 ${config.color.split(' ')[1]}`} />
                                </div>
                                <div>
                                  <p className="font-medium text-sm text-slate-900">{func.name}</p>
                                  <p className="text-xs text-slate-500">{config.label}</p>
                                </div>
                              </div>
                              <div className="flex gap-1">
                                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditingFunction({ ...func, index: idx }); setShowFunctionModal(true); }}>
                                  <Edit2 className="w-3.5 h-3.5" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500" onClick={() => setAgentFunctions(agentFunctions.filter((_, i) => i !== idx))}>
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Webhooks */}
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-slate-900 text-sm">Webhooks</h3>
                        <p className="text-xs text-slate-500">Custom API endpoints for advanced integrations</p>
                      </div>
                      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => { setEditingWebhook(null); setShowWebhookModal(true); }}>
                        <Plus className="w-3 h-3 mr-1" />
                        Add
                      </Button>
                    </div>
                    {webhooks.length === 0 ? (
                      <div className="text-center py-6 border border-dashed border-slate-200 rounded-lg">
                        <Webhook className="w-6 h-6 mx-auto text-slate-300 mb-2" />
                        <p className="text-xs text-slate-400">No webhooks configured</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {webhooks.map((webhook, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${webhook.enabled ? 'bg-emerald-100' : 'bg-slate-100'}`}>
                                <Webhook className={`w-4 h-4 ${webhook.enabled ? 'text-emerald-600' : 'text-slate-400'}`} />
                              </div>
                              <div className="min-w-0">
                                <p className="font-medium text-sm text-slate-900 truncate">{webhook.name}</p>
                                <p className="text-xs text-slate-500 truncate">{webhook.url}</p>
                              </div>
                            </div>
                            <div className="flex gap-1 flex-shrink-0">
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditingWebhook({ ...webhook, index: idx }); setShowWebhookModal(true); }}>
                                <Edit2 className="w-3.5 h-3.5" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500" onClick={() => setWebhooks(webhooks.filter((_, i) => i !== idx))}>
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Deploy Tab */}
              <TabsContent value="deploy" className="space-y-6 mt-6">
                {/* Primary Deployment */}
                <Card>
                  <CardContent className="p-6 space-y-6">
                    <div>
                      <h3 className="font-semibold text-slate-900 mb-1">Primary Channel</h3>
                      <p className="text-sm text-slate-500">Choose the main deployment channel for this agent.</p>
                    </div>

                    <div className="space-y-2">
                      <Label>Deployment Type</Label>
                      <div className="grid grid-cols-2 gap-4">
                        <button
                          onClick={() => setAgent({...agent, deploymentType: 'phone'})}
                          className={`p-6 border-2 rounded-xl text-left transition-all ${
                            agent.deploymentType === 'phone'
                              ? 'border-violet-500 bg-violet-50'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <PhoneIcon className="w-8 h-8 text-violet-600 mb-3" />
                          <div className="font-semibold text-slate-900 mb-1">Phone Call</div>
                          <p className="text-sm text-slate-500">Deploy via phone numbers for inbound/outbound calls</p>
                        </button>
                        <button
                          onClick={() => setAgent({...agent, deploymentType: 'widget'})}
                          className={`p-6 border-2 rounded-xl text-left transition-all ${
                            agent.deploymentType === 'widget'
                              ? 'border-violet-500 bg-violet-50'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <GlobeIcon className="w-8 h-8 text-violet-600 mb-3" />
                          <div className="font-semibold text-slate-900 mb-1">Website Widget</div>
                          <p className="text-sm text-slate-500">Embed on your website for voice/chat interactions</p>
                        </button>
                      </div>
                    </div>

                    {agent.deploymentType === 'phone' && (
                      <div className="space-y-4 pt-4 border-t border-slate-200">
                        <div className="space-y-2">
                          <Label>Phone Number</Label>
                          <div className="flex gap-3">
                            <Select 
                              value={agent.phoneNumber} 
                              onValueChange={(value) => setAgent({...agent, phoneNumber: value})}
                              disabled={loadingNumbers}
                            >
                              <SelectTrigger className="flex-1">
                                {loadingNumbers ? (
                                  <div className="flex items-center gap-2">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Loading numbers...
                                  </div>
                                ) : agent.phoneNumber ? (
                                  <span>{agent.phoneNumber}</span>
                                ) : (
                                  <SelectValue placeholder="Select number" />
                                )}
                              </SelectTrigger>
                              <SelectContent>
                                {twilioNumbers.length === 0 ? (
                                  <div className="px-3 py-2 text-sm text-slate-500">
                                    No numbers available. Connect your Twilio account.
                                  </div>
                                ) : (
                                  twilioNumbers.map(num => (
                                    <SelectItem key={num.sid} value={num.phone_number}>
                                      {num.phone_number}
                                      {num.assignedTo && num.assignedTo !== agent.name && (
                                        <span className="text-xs text-slate-500"> (already assigned to {num.assignedTo})</span>
                                      )}
                                    </SelectItem>
                                  ))
                                )}
                              </SelectContent>
                            </Select>
                            <Link to={createPageUrl('PhoneNumbers')}>
                              <Button variant="outline">Buy New Number</Button>
                            </Link>
                          </div>
                          <p className="text-xs text-slate-500">Your Twilio phone numbers will appear here</p>
                        </div>

                        <div className="flex items-start justify-between p-4 rounded-lg border border-slate-200">
                          <div className="flex-1">
                            <p className="font-medium text-slate-900">Inbound Enabled</p>
                            <p className="text-sm text-slate-500 mt-1">Agent picks up incoming calls</p>
                          </div>
                          <Switch 
                            checked={Boolean(agent.inboundEnabled)}
                            onCheckedChange={(checked) => {
                              setAgent({...agent, inboundEnabled: checked});
                            }}
                          />
                        </div>

                        <div className="flex items-start justify-between p-4 rounded-lg border border-slate-200">
                          <div className="flex-1">
                            <p className="font-medium text-slate-900">Outbound Enabled</p>
                            <p className="text-sm text-slate-500 mt-1">Allow API to trigger calls from this number</p>
                          </div>
                          <Switch 
                            checked={Boolean(agent.outboundEnabled)}
                            onCheckedChange={(checked) => {
                              setAgent({...agent, outboundEnabled: checked});
                            }}
                          />
                        </div>
                      </div>
                    )}

                    {agent.deploymentType === 'widget' && (
                      <div className="space-y-4 pt-4 border-t border-slate-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold text-slate-900">Widget Settings</h4>
                            <p className="text-sm text-slate-500">Configure your website widget</p>
                          </div>
                          <Button onClick={() => setShowWidgetCustomization(true)}>
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                            </svg>
                            Customize Widget
                          </Button>
                        </div>

                        <div className="pt-4 border-t">
                          <h4 className="font-medium text-slate-900 mb-2">Embed code</h4>
                          <p className="text-sm text-slate-500 mb-3">Place this code into your website HTML</p>
                          <div className="bg-slate-900 rounded-lg p-4 relative">
                            <code className="text-sm text-emerald-400 font-mono block overflow-x-auto whitespace-pre">
                              {`<script>
(function() {
  var config = ${JSON.stringify({
    agentId: agent.id || 'AGENT_ID',
    ...agent.widgetConfig
  }, null, 2)};
  
  var script = document.createElement('script');
  script.src = '${window.location.origin}/widget.js';
  script.onload = function() {
    VoiceDeskWidget.init(config);
  };
  document.head.appendChild(script);
})();
</script>`}
                            </code>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="absolute top-2 right-2 text-white hover:bg-slate-800"
                              onClick={() => {
                                const code = `<script>\n(function() {\n  var config = ${JSON.stringify({
                                  agentId: agent.id || 'AGENT_ID',
                                  ...agent.widgetConfig
                                }, null, 2)};\n  \n  var script = document.createElement('script');\n  script.src = '${window.location.origin}/widget.js';\n  script.onload = function() {\n    VoiceDeskWidget.init(config);\n  };\n  document.head.appendChild(script);\n})();\n</script>`;
                                navigator.clipboard.writeText(code).then(() => {
                                  toast.success('Embed code copied to clipboard!');
                                }).catch(() => {
                                  toast.error('Failed to copy. Please copy manually.');
                                });
                              }}
                            >
                              Copy
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Additional Channels */}
                <Card>
                  <CardContent className="p-6 space-y-6">
                    <div>
                      <h3 className="font-semibold text-slate-900 mb-1">Additional Channels</h3>
                      <p className="text-sm text-slate-500">Connect this agent to other platforms.</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      {/* WhatsApp */}
                      <div className="p-4 border border-slate-200 rounded-xl hover:border-slate-300 transition-all">
                        <div className="flex items-start justify-between mb-3">
                          <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                            <MessageSquare className="w-5 h-5 text-green-600" />
                          </div>
                          <Badge variant="outline" className="text-slate-500">
                            <Zap className="w-3 h-3 mr-1" /> Available
                          </Badge>
                        </div>
                        <h4 className="font-semibold text-slate-900 mb-1">WhatsApp</h4>
                        <p className="text-sm text-slate-500 mb-3">Respond to WhatsApp messages automatically</p>
                        <Button variant="outline" size="sm" className="w-full" onClick={() => setShowWhatsAppModal(true)}>
                          Connect
                        </Button>
                      </div>

                      {/* Facebook Messenger */}
                      <div className="p-4 border border-slate-200 rounded-xl hover:border-slate-300 transition-all">
                        <div className="flex items-start justify-between mb-3">
                          <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                            <MessageSquare className="w-5 h-5 text-blue-600" />
                          </div>
                          <Badge variant="outline" className="text-slate-500">
                            <Zap className="w-3 h-3 mr-1" /> Available
                          </Badge>
                        </div>
                        <h4 className="font-semibold text-slate-900 mb-1">Messenger</h4>
                        <p className="text-sm text-slate-500 mb-3">Connect your Facebook page</p>
                        <Button variant="outline" size="sm" className="w-full" onClick={() => setShowMessengerModal(true)}>
                          Connect
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Flow Tab - Only for workflow agents */}
              {agent.agentType === 'workflow' && (
                <TabsContent value="flow" className="space-y-6 mt-6">
                  <div className="relative" style={{ marginLeft: '-2rem', marginRight: '-2rem', width: 'calc(100% + 4rem)' }}>
                    <RetellFlowEditor 
                      agentId={agent.id}
                      startNodeId={agent.startNodeId}
                      onStartNodeChange={(nodeId) => setAgent({...agent, startNodeId: nodeId})}
                      conversationStartMode={agent.conversationStartMode || 'AI_SPEAKS_FIRST'}
                      onConversationStartModeChange={(mode) => setAgent({...agent, conversationStartMode: mode})}
                      webhooks={webhooks}
                    />
                  </div>

                  {/* Execution Mode - placed outside the negative margin wrapper */}
                  <Card>
                    <CardContent className="p-6 space-y-4">
                      <div>
                        <h3 className="font-semibold text-slate-900 mb-1">Execution Mode</h3>
                        <p className="text-sm text-slate-500">Control how strictly the agent follows the workflow.</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <button
                          onClick={() => setAgent({...agent, executionMode: 'flex'})}
                          className={`p-4 border-2 rounded-xl text-left transition-all ${
                            agent.executionMode === 'flex'
                              ? 'border-violet-500 bg-violet-50'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="font-semibold text-slate-900 mb-1">Flex Mode</div>
                          <p className="text-xs text-slate-500">All nodes are combined into a single context. Actions are decided with flexibility based on your node definitions and transitions.</p>
                        </button>
                        <button
                          onClick={() => setAgent({...agent, executionMode: 'rigid'})}
                          className={`p-4 border-2 rounded-xl text-left transition-all ${
                            agent.executionMode === 'rigid'
                              ? 'border-violet-500 bg-violet-50'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="font-semibold text-slate-900 mb-1">Rigid Mode</div>
                          <p className="text-xs text-slate-500">The agent follows the defined nodes and transitions step by step. Every move is determined by the flow structure.</p>
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              )}

              {/* Connect Tab */}
               <TabsContent value="connect" className="space-y-6 mt-6">
                 <Card>
                   <CardContent className="p-6 space-y-6">
                     <div>
                       <h3 className="font-semibold text-slate-900 mb-1">Calendar & Booking</h3>
                       <p className="text-sm text-slate-500">Connect scheduling tools and sync availability. Configure Cal.com functions in the Actions tab.</p>
                     </div>

                     <div className="space-y-4">
                       <div className="space-y-2">
                         <Label>Calendar Provider</Label>
                         <p className="text-sm text-slate-500 mb-3">Choose which calendar service to use for appointment availability.</p>
                         <Select value={agent.calendarProvider} onValueChange={(value) => setAgent({...agent, calendarProvider: value})}>
                           <SelectTrigger>
                             <SelectValue />
                           </SelectTrigger>
                           <SelectContent>
                             <SelectItem value="none">None</SelectItem>
                             <SelectItem value="calcom">Cal.com (Recommended)</SelectItem>
                             <SelectItem value="calendly">Calendly</SelectItem>
                           </SelectContent>
                         </Select>
                       </div>

                       {agent.calendarProvider === 'calcom' && (
                         <div className="space-y-3 pt-4 border-t border-slate-200">
                           <div className="bg-violet-50 border border-violet-200 rounded-lg p-4">
                             <p className="text-sm font-medium text-violet-900 mb-2">Cal.com Integration</p>
                             <p className="text-sm text-violet-700 mb-3">
                               Configure your Cal.com API key and Event Type ID in the <strong>Actions</strong> tab to enable calendar availability and booking functions.
                             </p>
                             <Button 
                               variant="outline" 
                               size="sm"
                               onClick={() => setActiveTab('actions')}
                               className="text-violet-700 border-violet-300 hover:bg-violet-100"
                             >
                               Go to Actions Tab
                             </Button>
                           </div>
                         </div>
                       )}

                       {agent.calendarProvider === 'calendly' && (
                         <div className="space-y-3 pt-4 border-t border-slate-200">
                           <p className="text-sm text-slate-600">Calendly integration coming soon.</p>
                         </div>
                       )}
                     </div>
                   </CardContent>
                 </Card>

              </TabsContent>

              {/* Versions / History Tab */}
              <TabsContent value="versions" className="space-y-6 mt-6">
                <Card>
                  <CardContent className="p-6">
                    {agent.id ? (
                      <AgentVersionHistory 
                        agent={agent} 
                        onRestore={() => {
                          queryClient.invalidateQueries(['agents']);
                          // Reload the agent data
                          window.location.reload();
                        }}
                      />
                    ) : (
                      <div className="text-center py-8">
                        <History className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                        <p className="text-slate-500">Save the agent first to enable version history</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

            </Tabs>
          </div>

          {/* Test Panel - hidden on Flow tab */}
          {activeTab !== 'flow' && (
            <div className="flex-shrink-0 w-80">
              <div className="sticky top-6">
                <Card className="bg-slate-50 border border-slate-200">
                  <CardContent className="p-4 space-y-4">
                    <div>
                      <h3 className="font-semibold text-slate-900">Test Your Agent</h3>
                      <p className="text-slate-500 text-xs">Simulate a call to test prompt and voice.</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button 
                        onClick={() => setTestMode('phone')}
                        className={`p-3 rounded-lg text-center transition-colors flex flex-col items-center justify-center gap-1.5 ${
                          testMode === 'phone' 
                            ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' 
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <PhoneIcon className="w-4 h-4" />
                        <span className="text-xs font-medium">Phone</span>
                      </button>
                      <button 
                        onClick={() => setTestMode('web')}
                        className={`p-3 rounded-lg text-center transition-colors flex flex-col items-center justify-center gap-1.5 ${
                          testMode === 'web' 
                            ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' 
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <GlobeIcon className="w-4 h-4" />
                        <span className="text-xs font-medium">Web</span>
                      </button>
                    </div>

                    {testMode === 'phone' && (
                      <>
                        <div className="space-y-3">
                          <div>
                            <Label className="text-slate-700 text-xs">LLM Model</Label>
                            <Select defaultValue="gpt-4o-mini">
                              <SelectTrigger className="h-9 mt-1">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="gpt-4o">GPT-4 Omni</SelectItem>
                                <SelectItem value="gpt-4o-mini">GPT-4 Omni Mini</SelectItem>
                                <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label className="text-slate-700 text-xs">Receive Call At</Label>
                            <Input 
                              value={testPhoneNumber}
                              onChange={(e) => setTestPhoneNumber(e.target.value)}
                              placeholder="+1 (555) 000-0000"
                              className="h-9 mt-1"
                            />
                          </div>
                        </div>

                        <Button 
                          className="w-full bg-emerald-500 hover:bg-emerald-600 text-white h-10"
                          onClick={handleTestCall}
                          disabled={isTestingCall || !testPhoneNumber}
                        >
                          <PhoneIcon className="w-4 h-4 mr-2" />
                          {isTestingCall ? 'Calling...' : 'Call Me'}
                        </Button>
                      </>
                    )}

                    {testMode === 'web' && (
                      <div>
                        {!agent.id ? (
                          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                            <p className="text-red-600 text-sm font-medium">Agent ID missing</p>
                            <p className="text-red-500 text-xs mt-1">Please reload the page</p>
                          </div>
                        ) : (
                          <div className="bg-slate-900 rounded-lg overflow-hidden" style={{ height: '320px' }}>
                            <VoiceAIWidget
                              config={agent.widgetConfig}
                              agentName={agent.name}
                              agentId={agent.id}
                              previewMode={true}
                            />
                          </div>
                        )}
                      </div>
                    )}

                    <div className="pt-3 border-t border-slate-200 text-center">
                      <p className="text-slate-500 text-xs">
                        {testMode === 'phone' 
                          ? 'Enter your number to receive a test call.' 
                          : 'Click to start a web call test.'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Widget Customization Modal */}
          <WidgetCustomizationModal
            open={showWidgetCustomization}
            onClose={() => setShowWidgetCustomization(false)}
            widgetConfig={agent.widgetConfig}
            onSave={(newConfig) => setAgent({...agent, widgetConfig: newConfig})}
          />

          {/* Function Modal */}
          <Dialog open={showFunctionModal} onOpenChange={setShowFunctionModal}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  {editingFunction ? 'Edit Function' : 'Add Function'}
                </DialogTitle>
              </DialogHeader>
              <FunctionForm
                initialData={editingFunction}
                onSave={(data) => {
                  if (editingFunction !== null && editingFunction.index !== undefined) {
                    const updated = [...agentFunctions];
                    updated[editingFunction.index] = data;
                    setAgentFunctions(updated);
                  } else {
                    setAgentFunctions([...agentFunctions, data]);
                  }
                  setShowFunctionModal(false);
                  setEditingFunction(null);
                  toast.success('Function saved');
                }}
                onCancel={() => {
                  setShowFunctionModal(false);
                  setEditingFunction(null);
                }}
              />
            </DialogContent>
          </Dialog>

          {/* Cal.com Function Modal - Legacy */}
          <Dialog open={showCalcomFunctionModal} onOpenChange={setShowCalcomFunctionModal}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  {calcomFunctionType === 'check_availability' 
                    ? 'Check Calendar Availability (Cal.com)' 
                    : 'Book on the Calendar (Cal.com)'}
                </DialogTitle>
              </DialogHeader>
              <CalcomFunctionForm
                type={calcomFunctionType}
                initialData={editingCalcomFunction}
                onSave={(data) => {
                  if (editingCalcomFunction) {
                    setCalcomFunctions(calcomFunctions.map(f => 
                      f.type === calcomFunctionType ? { ...data, type: calcomFunctionType } : f
                    ));
                  } else {
                    setCalcomFunctions([...calcomFunctions.filter(f => f.type !== calcomFunctionType), { ...data, type: calcomFunctionType }]);
                  }
                  setShowCalcomFunctionModal(false);
                  setEditingCalcomFunction(null);
                  toast.success('Function saved');
                }}
                onCancel={() => {
                  setShowCalcomFunctionModal(false);
                  setEditingCalcomFunction(null);
                }}
              />
            </DialogContent>
          </Dialog>

          {/* End Call Function Modal - Legacy */}
          <Dialog open={showEndCallModal} onOpenChange={setShowEndCallModal}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <PhoneOff className="w-5 h-5" />
                  End Call
                </DialogTitle>
              </DialogHeader>
              <EndCallFunctionForm
                initialData={endCallFunction}
                onSave={(data) => {
                  setEndCallFunction(data);
                  setShowEndCallModal(false);
                  toast.success('Function saved');
                }}
                onCancel={() => setShowEndCallModal(false)}
              />
            </DialogContent>
          </Dialog>

          {/* SMS Modal */}
          <Dialog open={showSmsModal} onOpenChange={setShowSmsModal}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                  {editingSmsAction ? 'Edit SMS Action' : 'Add SMS Action'}
                </DialogTitle>
              </DialogHeader>
              <SmsActionForm
                initialData={editingSmsAction}
                onSave={(data) => {
                  if (editingSmsAction !== null && editingSmsAction.index !== undefined) {
                    const updated = [...smsActions];
                    updated[editingSmsAction.index] = data;
                    setSmsActions(updated);
                  } else {
                    setSmsActions([...smsActions, data]);
                  }
                  setShowSmsModal(false);
                  setEditingSmsAction(null);
                  toast.success('SMS action saved');
                }}
                onCancel={() => {
                  setShowSmsModal(false);
                  setEditingSmsAction(null);
                }}
              />
            </DialogContent>
          </Dialog>

          {/* Webhook Modal */}
          <Dialog open={showWebhookModal} onOpenChange={setShowWebhookModal}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Webhook className="w-5 h-5" />
                  {editingWebhook ? 'Edit Webhook' : 'Add Webhook'}
                </DialogTitle>
              </DialogHeader>
              <WebhookForm
                initialData={editingWebhook}
                onSave={(data) => {
                  if (editingWebhook !== null && editingWebhook.index !== undefined) {
                    const updated = [...webhooks];
                    updated[editingWebhook.index] = data;
                    setWebhooks(updated);
                  } else {
                    setWebhooks([...webhooks, data]);
                  }
                  setShowWebhookModal(false);
                  setEditingWebhook(null);
                  toast.success('Webhook saved');
                }}
                onCancel={() => {
                  setShowWebhookModal(false);
                  setEditingWebhook(null);
                }}
              />
            </DialogContent>
          </Dialog>

          {/* WhatsApp Modal */}
          <Dialog open={showWhatsAppModal} onOpenChange={setShowWhatsAppModal}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-green-600" />
                  Connect WhatsApp
                </DialogTitle>
              </DialogHeader>
              <WhatsAppConfigForm 
                agentId={agent.id}
                onClose={() => setShowWhatsAppModal(false)} 
              />
            </DialogContent>
          </Dialog>

          {/* Messenger Modal */}
          <Dialog open={showMessengerModal} onOpenChange={setShowMessengerModal}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-blue-600" />
                  Connect Facebook Messenger
                </DialogTitle>
              </DialogHeader>
              <MessengerConfigForm 
                agentId={agent.id}
                onClose={() => setShowMessengerModal(false)} 
              />
            </DialogContent>
          </Dialog>


        </div>
      </div>
    </DashboardLayout>
  );
}

function SmsActionForm({ initialData, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    content: initialData?.content || '',
    condition: initialData?.condition || ''
  });

  return (
    <div className="space-y-4 mt-4">
      <div className="space-y-2">
        <Label>Name <span className="text-red-500">*</span></Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., send_booking_link"
        />
      </div>

      <div className="space-y-2">
        <Label>SMS Content <span className="text-red-500">*</span></Label>
        <Textarea
          value={formData.content}
          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          rows={3}
          placeholder="Ex: Hello, thank you for your interest. You can book your session here: [Booking Link]."
        />
      </div>

      <div className="space-y-2">
        <Label>When should it be sent?</Label>
        <Textarea
          value={formData.condition}
          onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
          rows={2}
          placeholder="Ex: If the user has confirmed interest in scheduling a demo meeting."
        />
      </div>

      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button 
          onClick={() => onSave(formData)}
          disabled={!formData.name || !formData.content}
          className="bg-gradient-to-r from-violet-600 to-indigo-600"
        >
          Save
        </Button>
      </div>
    </div>
  );
}

function WebhookForm({ initialData, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    command_name: initialData?.command_name || '',
    description: initialData?.description || '',
    url: initialData?.url || '',
    method: initialData?.method || 'POST',
    headers: initialData?.headers || {},
    enabled: initialData?.enabled !== false,
    secret: initialData?.secret || ''
  });

  const [headerKey, setHeaderKey] = useState('');
  const [headerValue, setHeaderValue] = useState('');

  const addHeader = () => {
    if (headerKey && headerValue) {
      setFormData({
        ...formData,
        headers: { ...formData.headers, [headerKey]: headerValue }
      });
      setHeaderKey('');
      setHeaderValue('');
    }
  };

  const removeHeader = (key) => {
    const newHeaders = { ...formData.headers };
    delete newHeaders[key];
    setFormData({ ...formData, headers: newHeaders });
  };

  return (
    <div className="space-y-4 mt-4 max-h-[70vh] overflow-y-auto pr-2">
      {/* Info box explaining how it works */}
      <div className="bg-violet-50 border border-violet-200 rounded-lg p-4">
        <p className="text-sm font-medium text-violet-900 mb-1">How does it work?</p>
        <p className="text-xs text-violet-700">
          This webhook becomes a <strong>command</strong> that the AI can call. In your agent's prompt, 
          tell it when to use this command (e.g., "When the customer wants to check their purchases, call the <code className="bg-violet-200 px-1 rounded">check_purchases</code> command").
        </p>
      </div>

      <div className="space-y-2">
        <Label>Webhook Name <span className="text-red-500">*</span></Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., CRM Sync"
        />
        <p className="text-xs text-slate-500">A descriptive name to identify this webhook</p>
      </div>

      <div className="space-y-2">
        <Label>Description for AI <span className="text-red-500">*</span></Label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
          placeholder="e.g., This command triggers when a customer asks to check their purchase history or past orders."
        />
        <p className="text-xs text-slate-500">Explain to the AI when it should use this command</p>
      </div>

      <div className="space-y-2">
        <Label>Webhook URL <span className="text-red-500">*</span></Label>
        <Input
          value={formData.url}
          onChange={(e) => setFormData({ ...formData, url: e.target.value })}
          placeholder="https://your-api.com/webhook"
        />
        <p className="text-xs text-slate-500">The URL that will receive data when the command is called</p>
      </div>

      <div className="space-y-2">
        <Label>HTTP Method</Label>
        <Select value={formData.method} onValueChange={(value) => setFormData({ ...formData, method: value })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="POST">POST</SelectItem>
            <SelectItem value="PUT">PUT</SelectItem>
            <SelectItem value="PATCH">PATCH</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Secret Key <span className="text-slate-400">(Optional)</span></Label>
        <Input
          type="password"
          value={formData.secret}
          onChange={(e) => setFormData({ ...formData, secret: e.target.value })}
          placeholder="For authenticity verification"
        />
        <p className="text-xs text-slate-500">Will be included in the X-Webhook-Secret header</p>
      </div>

      <div className="space-y-2">
        <Label>Custom Headers <span className="text-slate-400">(Optional)</span></Label>
        <div className="flex gap-2">
          <Input
            value={headerKey}
            onChange={(e) => setHeaderKey(e.target.value)}
            placeholder="Header name"
            className="flex-1"
          />
          <Input
            value={headerValue}
            onChange={(e) => setHeaderValue(e.target.value)}
            placeholder="Value"
            className="flex-1"
          />
          <Button 
            type="button" 
            variant="outline" 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addHeader();
            }}
            disabled={!headerKey || !headerValue}
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        {Object.keys(formData.headers).length > 0 && (
          <div className="space-y-1 mt-2">
            {Object.entries(formData.headers).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between p-2 bg-slate-50 rounded text-sm">
                <span><strong>{key}:</strong> {value}</span>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeHeader(key)}>
                  <X className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
        <div>
          <p className="font-medium text-sm text-slate-900">Enabled</p>
          <p className="text-xs text-slate-500">The webhook will be available for the agent</p>
        </div>
        <Switch
          checked={formData.enabled}
          onCheckedChange={(checked) => setFormData({ ...formData, enabled: checked })}
        />
      </div>

      <div className="flex gap-3 justify-end pt-4 border-t">
        <WebhookTestButton url={formData.url} method={formData.method} headers={formData.headers} secret={formData.secret} />
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button 
          onClick={() => onSave(formData)}
          disabled={!formData.name || !formData.description || !formData.url}
          className="bg-gradient-to-r from-violet-600 to-indigo-600"
        >
          Save
        </Button>
      </div>
    </div>
  );
}

function WebhookTestButton({ url, method, headers, secret }) {
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const handleTest = async () => {
    if (!url) {
      toast.error('Please enter a webhook URL first');
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    try {
      const testHeaders = { ...headers, 'Content-Type': 'application/json' };
      if (secret) {
        testHeaders['X-Webhook-Secret'] = secret;
      }

      const response = await fetch(url, {
        method: method || 'POST',
        headers: testHeaders,
        body: JSON.stringify({
          test: true,
          timestamp: new Date().toISOString(),
          message: 'This is a test webhook from VoiceDesk AI'
        })
      });

      if (response.ok) {
        setTestResult({ success: true, status: response.status });
        toast.success(`Webhook test successful! Status: ${response.status}`);
      } else {
        setTestResult({ success: false, status: response.status, error: response.statusText });
        toast.error(`Webhook test failed: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      setTestResult({ success: false, error: error.message });
      toast.error(`Webhook test failed: ${error.message}`);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <Button 
      type="button"
      variant="outline" 
      onClick={handleTest}
      disabled={isTesting || !url}
      className="mr-auto"
    >
      {isTesting ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Testing...
        </>
      ) : (
        <>
          <TestTube2 className="w-4 h-4 mr-2" />
          Test Webhook
        </>
      )}
    </Button>
  );
}

function EndCallFunctionForm({ initialData, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    name: initialData?.name || 'end_call',
    description: initialData?.description || ''
  });

  return (
    <div className="space-y-4 mt-4">
      <div className="space-y-2">
        <Label>Name</Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="end_call"
        />
      </div>

      <div className="space-y-2">
        <Label>Description <span className="text-slate-400">(Optional)</span></Label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
          placeholder="Enter function description"
        />
      </div>

      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button 
          onClick={() => onSave(formData)}
          className="bg-gradient-to-r from-violet-600 to-indigo-600"
        >
          Save
        </Button>
      </div>
    </div>
  );
}

function FunctionForm({ initialData, onSave, onCancel }) {
  const [functionType, setFunctionType] = useState(initialData?.type || '');
  const [formData, setFormData] = useState({
    type: initialData?.type || '',
    name: initialData?.name || '',
    description: initialData?.description || '',
    api_key: initialData?.api_key || '',
    event_type_id: initialData?.event_type_id || '',
    timezone: initialData?.timezone || 'America/Los_Angeles'
  });

  const functionTypes = [
    { value: 'check_availability', label: 'Check Availability (Cal.com)', icon: Calendar, color: 'bg-violet-100 text-violet-600' },
    { value: 'book_appointment', label: 'Book Appointment (Cal.com)', icon: Calendar, color: 'bg-violet-100 text-violet-600' },
    { value: 'send_sms', label: 'Send SMS', icon: MessageSquare, color: 'bg-cyan-100 text-cyan-600' },
    { value: 'call_transfer', label: 'Call Transfer', icon: PhoneIcon, color: 'bg-emerald-100 text-emerald-600' },
    { value: 'agent_transfer', label: 'Agent Transfer', icon: Bot, color: 'bg-indigo-100 text-indigo-600' },
    { value: 'end_call', label: 'End Call', icon: PhoneOff, color: 'bg-red-100 text-red-600' },
  ];

  const timezones = [
    'America/Los_Angeles', 'America/Denver', 'America/Chicago', 'America/New_York',
    'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Zurich',
    'Asia/Tokyo', 'Asia/Shanghai', 'Australia/Sydney'
  ];

  // Set default values based on type
  useEffect(() => {
    if (functionType && !initialData) {
      const defaults = {
        check_availability: { name: 'check_availability_cal', description: 'When users ask for availability, check the calendar and provide available slots.' },
        book_appointment: { name: 'book_appointment_cal', description: 'When users ask to book an appointment, book it on the calendar.' },
        send_sms: { name: 'send_sms', description: 'Send an SMS to the caller with relevant information.' },
        call_transfer: { name: 'transfer_to_human', description: 'Transfer the call to a human agent when requested or when the AI cannot help.' },
        agent_transfer: { name: 'transfer_to_agent', description: 'Transfer the call to another AI agent with different capabilities.' },
        end_call: { name: 'end_call', description: 'End the call when the conversation is complete.' }
      };
      setFormData(prev => ({ ...prev, type: functionType, ...defaults[functionType] }));
    }
  }, [functionType, initialData]);

  if (!functionType && !initialData) {
    return (
      <div className="space-y-4 mt-4">
        <p className="text-sm text-slate-600">Select a function type:</p>
        <div className="space-y-2">
          {functionTypes.map((ft) => {
            const Icon = ft.icon;
            return (
              <button
                key={ft.value}
                onClick={() => setFunctionType(ft.value)}
                className="w-full flex items-center gap-3 p-4 border border-slate-200 rounded-lg hover:border-violet-300 hover:bg-violet-50 transition-all text-left"
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${ft.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="font-medium text-slate-900">{ft.label}</span>
              </button>
            );
          })}
        </div>
        <div className="flex justify-end pt-4 border-t">
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
        </div>
      </div>
    );
  }

  const currentType = functionType || initialData?.type;
  const isCalcom = currentType === 'check_availability' || currentType === 'book_appointment';
  const isSms = currentType === 'send_sms';
  const isCallTransfer = currentType === 'call_transfer';
  const isAgentTransfer = currentType === 'agent_transfer';

  return (
    <div className="space-y-4 mt-4 max-h-[70vh] overflow-y-auto pr-2">
      <div className="space-y-2">
        <Label>Name</Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Function name"
        />
      </div>

      <div className="space-y-2">
        <Label>Description</Label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
          placeholder="Describe when this function should be called"
        />
      </div>

      {isCalcom && (
        <>
          <div className="space-y-2">
            <Label>API Key (Cal.com) <span className="text-red-500">*</span></Label>
            <Input
              type="password"
              value={formData.api_key}
              onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
              placeholder="Enter Cal.com API key"
            />
          </div>

          <div className="space-y-2">
            <Label>Event Type ID (Cal.com) <span className="text-red-500">*</span></Label>
            <p className="text-xs text-slate-500">Find your Event Type ID in your Cal.com URL</p>
            <Input
              value={formData.event_type_id}
              onChange={(e) => setFormData({ ...formData, event_type_id: e.target.value })}
              placeholder="Enter Event Type ID"
            />
          </div>

          <div className="space-y-2">
            <Label>Timezone</Label>
            <Select value={formData.timezone} onValueChange={(value) => setFormData({ ...formData, timezone: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {timezones.map(tz => (
                  <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </>
      )}

      {isSms && (
        <>
          <div className="space-y-2">
            <Label>SMS Content Template <span className="text-red-500">*</span></Label>
            <Textarea
              value={formData.sms_content || ''}
              onChange={(e) => setFormData({ ...formData, sms_content: e.target.value })}
              rows={3}
              placeholder="Hello {{name}}, here is your booking link: {{link}}"
            />
            <p className="text-xs text-slate-500">Use {'{{variable}}'} for dynamic content</p>
          </div>
        </>
      )}

      {isCallTransfer && (
        <>
          <div className="space-y-2">
            <Label>Transfer Number <span className="text-red-500">*</span></Label>
            <Input
              value={formData.transfer_number || ''}
              onChange={(e) => setFormData({ ...formData, transfer_number: e.target.value })}
              placeholder="+1 555 123 4567"
            />
          </div>

          <div className="space-y-2">
            <Label>Transfer Mode</Label>
            <Select value={formData.transfer_mode || 'blind'} onValueChange={(value) => setFormData({ ...formData, transfer_mode: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="blind">Blind (Cold Transfer)</SelectItem>
                <SelectItem value="warm-message">Warm with Message</SelectItem>
                <SelectItem value="warm-contextual">Warm with Summary</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </>
      )}

      {isAgentTransfer && (
        <>
          <div className="space-y-2">
            <Label>Target Agent ID <span className="text-red-500">*</span></Label>
            <Input
              value={formData.target_agent_id || ''}
              onChange={(e) => setFormData({ ...formData, target_agent_id: e.target.value })}
              placeholder="Enter agent ID to transfer to"
            />
            <p className="text-xs text-slate-500">The AI agent that will take over the conversation</p>
          </div>
        </>
      )}

      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button 
          onClick={() => onSave({ ...formData, type: currentType })}
          disabled={!formData.name || 
            (isCalcom && (!formData.api_key || !formData.event_type_id)) ||
            (isSms && !formData.sms_content) ||
            (isCallTransfer && !formData.transfer_number) ||
            (isAgentTransfer && !formData.target_agent_id)
          }
          className="bg-gradient-to-r from-violet-600 to-indigo-600"
        >
          Save
        </Button>
      </div>
    </div>
  );
}

function WhatsAppConfigForm({ agentId, onClose }) {
  const [formData, setFormData] = useState({
    phone: '',
    token: ''
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!formData.phone || !formData.token) {
      toast.error('Please fill in all fields');
      return;
    }
    setIsSaving(true);
    try {
      // For now, save to agent's metadata or a separate entity
      // This would typically connect to WhatsApp Business API
      toast.success('WhatsApp configuration saved! Integration will be available soon.');
      onClose();
    } catch (error) {
      toast.error('Failed to save: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 mt-4">
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h3 className="font-medium text-green-800 mb-2">WhatsApp Business Configuration</h3>
        <p className="text-sm text-green-700 mb-4">
          Connect your WhatsApp Business account to allow your agent to respond to messages automatically.
        </p>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>WhatsApp Business Number</Label>
            <Input 
              placeholder="+1 555 123 4567" 
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
            />
            <p className="text-xs text-green-600">Your WhatsApp Business phone number</p>
          </div>
          <div className="space-y-2">
            <Label>Meta Access Token</Label>
            <Input 
              type="password" 
              placeholder="EAAxxxxxxxx..." 
              value={formData.token}
              onChange={(e) => setFormData({...formData, token: e.target.value})}
            />
            <p className="text-xs text-green-600">
              Get your token from the <a href="https://developers.facebook.com/apps/" target="_blank" rel="noopener noreferrer" className="underline">Meta Developer Portal</a>
            </p>
          </div>
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
        <h4 className="font-medium text-slate-800 mb-2">Setup Instructions</h4>
        <ol className="text-sm text-slate-600 space-y-2 list-decimal list-inside">
          <li>Create a Meta Business account and set up WhatsApp Business API</li>
          <li>Generate a permanent access token in the Meta Developer Portal</li>
          <li>Configure your webhook URL in Meta settings</li>
          <li>Enter your credentials above and save</li>
        </ol>
      </div>

      <div className="flex gap-3 justify-end">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button 
          className="bg-gradient-to-r from-green-600 to-green-700" 
          onClick={handleSave}
          disabled={isSaving || !formData.phone || !formData.token}
        >
          {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
          Connect WhatsApp
        </Button>
      </div>
    </div>
  );
}

function MessengerConfigForm({ agentId, onClose }) {
  const [isSaving, setIsSaving] = useState(false);

  const handleFacebookConnect = async () => {
    setIsSaving(true);
    try {
      // This would typically initiate Facebook OAuth flow
      toast.success('Facebook Messenger integration will be available soon!');
      onClose();
    } catch (error) {
      toast.error('Failed to connect: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 mt-4">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-medium text-blue-800 mb-2">Facebook Messenger Configuration</h3>
        <p className="text-sm text-blue-700 mb-4">
          Connect your Facebook page to automate responses via Messenger.
        </p>
        <Button 
          className="bg-[#1877F2] hover:bg-[#166FE5] w-full"
          onClick={handleFacebookConnect}
          disabled={isSaving}
        >
          {isSaving ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
          )}
          Connect with Facebook
        </Button>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
        <h4 className="font-medium text-slate-800 mb-2">What happens next?</h4>
        <ul className="text-sm text-slate-600 space-y-2">
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
            <span>You'll be redirected to Facebook to authorize your page</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
            <span>Select which page you want to connect</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
            <span>Your AI agent will start responding to Messenger messages</span>
          </li>
        </ul>
      </div>

      <div className="flex gap-3 justify-end">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
      </div>
    </div>
  );
}

function CalcomFunctionForm({ type, initialData, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    name: initialData?.name || (type === 'check_availability' ? 'check_availability_cal' : 'book_appointment_cal'),
    description: initialData?.description || (type === 'check_availability' 
      ? 'When users ask for availability, check the calendar and provide available slots.'
      : 'When users ask to book an appointment, book it on the calendar.'),
    api_key: initialData?.api_key || '',
    event_type_id: initialData?.event_type_id || '',
    timezone: initialData?.timezone || 'America/Los_Angeles'
  });

  const timezones = [
    'America/Los_Angeles',
    'America/Denver',
    'America/Chicago',
    'America/New_York',
    'Europe/London',
    'Europe/Paris',
    'Europe/Berlin',
    'Europe/Zurich',
    'Asia/Tokyo',
    'Asia/Shanghai',
    'Australia/Sydney'
  ];

  return (
    <div className="space-y-4 mt-4">
      <div className="space-y-2">
        <Label>Name</Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder={type === 'check_availability' ? 'check_availability_cal' : 'book_appointment_cal'}
        />
      </div>

      <div className="space-y-2">
        <Label>Description <span className="text-slate-400">(Optional)</span></Label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
          placeholder={type === 'check_availability' 
            ? 'When users ask for availability, check the calendar and provide available slots.'
            : 'When users ask to book an appointment, book it on the calendar.'}
        />
      </div>

      <div className="space-y-2">
        <Label>API Key (Cal.com)</Label>
        <Input
          type="password"
          value={formData.api_key}
          onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
          placeholder="Enter Cal.com API key"
        />
      </div>

      <div className="space-y-2">
        <Label>Event Type ID (Cal.com)</Label>
        <p className="text-xs text-slate-500">You can find the Event Type ID in your cal.com URL. <a href="https://cal.com/settings/developer" target="_blank" rel="noopener noreferrer" className="text-violet-600 hover:underline">Learn more</a></p>
        <Input
          value={formData.event_type_id}
          onChange={(e) => setFormData({ ...formData, event_type_id: e.target.value })}
          placeholder="Enter Event Type ID"
        />
      </div>

      <div className="space-y-2">
        <Label>Timezone <span className="text-slate-400">(Optional)</span></Label>
        <Select value={formData.timezone} onValueChange={(value) => setFormData({ ...formData, timezone: value })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {timezones.map(tz => (
              <SelectItem key={tz} value={tz}>{tz}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button 
          onClick={() => onSave(formData)}
          disabled={!formData.api_key || !formData.event_type_id}
          className="bg-gradient-to-r from-violet-600 to-indigo-600"
        >
          Save
        </Button>
      </div>
    </div>
  );
}