import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { 
  Phone, Play, Square, ArrowLeft, Mic, Volume2, 
  FileText, Download, Sparkles, Clock, Bot, User, ArrowRight, Loader2
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

export default function CallSimulator() {
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [callState, setCallState] = useState('idle'); // idle, ringing, active, ended
  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [callDuration, setCallDuration] = useState(0);
  const [summary, setSummary] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const callIntervalRef = useRef(null);
  const streamRef = useRef(null);
  const silenceTimeoutRef = useRef(null);
  const silenceThresholdRef = useRef(1000); // 1 second of silence to auto-send

  // Fetch all AI agents
  const { data: agents = [], isLoading: isLoadingAgents } = useQuery({
    queryKey: ['aiAgents'],
    queryFn: () => base44.entities.AIAgent.list(),
  });

  // Set first agent as default when agents load
  useEffect(() => {
    if (agents.length > 0 && !selectedAgent) {
      setSelectedAgent(agents[0].id);
    }
  }, [agents, selectedAgent]);

  const quickResponses = [
    "I'd like to book an appointment",
    "What are your hours?",
    "How much does it cost?",
    "Can I speak to a manager?",
    "I need to reschedule",
  ];

  const startCall = async () => {
    console.log('startCall function triggered');
    setCallState('ringing');
    setTimeout(async () => {
      setCallState('active');

      const currentAgent = agents.find(a => a.id === selectedAgent);

      if (!currentAgent) {
        toast.error('Agent not found');
        setCallState('idle');
        return;
      }

      if (!currentAgent.voice_provider || !currentAgent.voice_id) {
        toast.error('Agent voice not configured. Please set up voice in AI Agents.');
        setCallState('idle');
        return;
      }

      const greeting = currentAgent?.greeting || "Hello! How can I help you today?";

      setMessages([
        { role: 'agent', text: greeting, time: new Date() }
      ]);

      // Start duration timer
      callIntervalRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);

      // Play greeting audio and wait for it to finish before starting recording
      try {
        await playAgentGreeting(currentAgent);
        console.log('Greeting completed, starting continuous recording...');
        // Wait a bit after greeting finishes, then start recording
        setTimeout(() => {
          startContinuousRecording();
        }, 500);
      } catch (error) {
        console.error('Error during greeting:', error);
        setCallState('idle');
      }
    }, 2000);
  };

  const playAgentGreeting = async (agent) => {
    return new Promise((resolve, reject) => {
      if (!agent) {
        reject(new Error('No agent provided'));
        return;
      }

      const playGreeting = async () => {
        try {
          const response = await base44.functions.invoke('generateVoiceGreeting', {
            agentId: agent.id,
            text: agent.greeting || "Hello! How can I help you today?"
          });

          if (response.data.error) {
            const errorMsg = response.data.error;
            console.error('Greeting error:', errorMsg);
            toast.error(errorMsg);
            reject(new Error(errorMsg));
            return;
          }

          if (response.data.audioUrl) {
            const audio = new Audio(response.data.audioUrl);
            let finished = false;
            
            // Fallback timeout in case onended doesn't fire
            const timeoutId = setTimeout(() => {
              if (!finished) {
                console.log('Greeting timeout reached, proceeding to recording');
                finished = true;
                resolve();
              }
            }, 5000);
            
            audio.onended = () => {
              if (!finished) {
                console.log('Greeting finished playing');
                finished = true;
                clearTimeout(timeoutId);
                resolve();
              }
            };
            audio.onerror = (err) => {
              console.error('Audio playback error:', err);
              finished = true;
              clearTimeout(timeoutId);
              reject(err);
            };
            audio.play().catch(err => {
              console.error('Error playing audio:', err);
              finished = true;
              clearTimeout(timeoutId);
              reject(err);
            });
          } else {
            console.log('No audio URL returned');
            reject(new Error('No audio generated'));
          }
        } catch (error) {
          console.error('Error generating greeting:', error);
          toast.error('Failed to generate greeting: ' + (error.response?.data?.error || error.message));
          reject(error);
        }
      };

      playGreeting();
    });
  };

  const endCall = () => {
    setCallState('ended');
    if (callIntervalRef.current) {
      clearInterval(callIntervalRef.current);
    }
    stopContinuousRecording();
    
    // Generate summary
    setSummary({
      duration: callDuration,
      outcome: messages.length > 2 ? 'Conversation Completed' : 'Call Ended',
      sentiment: 'Neutral',
      keyPoints: messages.filter(m => m.role === 'user').map(m => m.text.substring(0, 50) + '...')
    });
  };

  const startContinuousRecording = async () => {
    console.log('Attempting to start continuous recording.');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: false
        } 
      });
      streamRef.current = stream;
      console.log('Microphone access granted');

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
          console.log('Audio chunk received:', event.data.size, 'bytes');
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        console.log('Recording stopped, blob size:', audioBlob.size, 'bytes');
        if (audioBlob.size > 5000) { // Only process if we have meaningful audio
          await processVoiceInput(audioBlob);
        } else {
          console.log('Audio too small, skipping');
          if (callState === 'active') {
            setTimeout(() => startContinuousRecording(), 500);
          }
        }
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start(100);
      setIsRecording(true);
      console.log('Recording started');

      // Robust silence detection with extended timeout
      let lastChunkCount = 0;
      let silenceCounter = 0;
      let recordingStartTime = Date.now();

      const silenceCheckInterval = setInterval(() => {
        const now = Date.now();
        const timeSinceRecordingStart = now - recordingStartTime;
        const currentChunkCount = audioChunksRef.current.length;

        // Check if new audio data arrived
        if (currentChunkCount > lastChunkCount) {
          silenceCounter = 0;
          lastChunkCount = currentChunkCount;
          console.log('Audio detected, chunks:', currentChunkCount);
        } else {
          silenceCounter++;
        }

        // Stop only after: 1 second of recording + 50 silence checks (5 seconds) + audio received
        if (timeSinceRecordingStart > 1000 && silenceCounter >= 50 && lastChunkCount > 0) {
          console.log('Silence detected after audio, stopping recording');
          clearInterval(silenceCheckInterval);
          mediaRecorder.stop();
          setIsRecording(false);
        }
      }, 100);

      silenceTimeoutRef.current = silenceCheckInterval;
    } catch (error) {
      console.error('Error starting recording:', error);
      toast.error('Microphone access denied: ' + error.message);
    }
  };

  const stopContinuousRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
  };

  const processVoiceInput = async (audioBlob) => {
    if (callState !== 'active') return;

    setIsProcessing(true);

    try {
      // Convert blob to base64
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);

      reader.onloadend = async () => {
        const base64Audio = reader.result.split(',')[1];

        try {
          const response = await base44.functions.invoke('simulateCall', {
            agentId: selectedAgent,
            audioData: base64Audio,
            conversationContext: messages.map(msg => ({ role: msg.role, content: msg.text }))
          });

          if (response.data.error) {
            toast.error('Error: ' + response.data.error);
            console.error('Call error:', response.data.error);
            setIsProcessing(false);
            return;
          }

          const { transcription, agentResponse, audioUrl } = response.data;

          if (transcription) {
            // Add user message
            setMessages(prev => [...prev, 
              { role: 'user', text: transcription, time: new Date() }
            ]);
          }

          if (agentResponse) {
            // Add agent response
            setMessages(prev => [...prev,
              { role: 'agent', text: agentResponse, time: new Date() }
            ]);
          }

          // Play agent audio response
          if (audioUrl) {
            const audio = new Audio(audioUrl);
            await audio.play().catch(err => {
              console.error('Error playing audio:', err);
            });
            console.log('Agent response played');
          }
        } catch (error) {
          console.error('Error in processVoiceInput callback:', error);
          toast.error('Failed to process: ' + (error.response?.data?.error || error.message));
        } finally {
          setIsProcessing(false);
        }
      };
    } catch (error) {
      console.error('Error preparing voice input:', error);
      toast.error('Failed to prepare voice input');
      setIsProcessing(false);
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const selectedAgentData = agents.find(a => a.id === selectedAgent);

  return (
    <DashboardLayout currentPage="CallSimulator">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Call Simulator</h1>
          <p className="text-slate-600 mt-2">Test your agent's voice and logic in a sandbox environment.</p>
        </div>

        <div className="grid lg:grid-cols-[400px_1fr] gap-6">
          {/* Left Panel - Agent Selection & Controls */}
          <div className="space-y-4">
            <Card>
              <CardContent className="p-6 space-y-6">
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-slate-700">Select Agent</Label>
                  <Select value={selectedAgent || ''} onValueChange={setSelectedAgent} disabled={callState !== 'idle' || isLoadingAgents}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select an agent..." />
                    </SelectTrigger>
                    <SelectContent>
                      {isLoadingAgents ? (
                        <SelectItem value="loading" disabled>Loading agents...</SelectItem>
                      ) : agents.length === 0 ? (
                        <SelectItem value="none" disabled>No agents available</SelectItem>
                      ) : (
                        agents.map(agent => (
                          <SelectItem key={agent.id} value={agent.id}>{agent.name}</SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {/* Agent Info */}
                {selectedAgentData && (
                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <div>
                      <p className="text-sm font-medium text-slate-700 mb-1">Voice:</p>
                      <p className="text-sm text-slate-600">{selectedAgentData.voice_name || 'Default Voice'}</p>
                      <p className="text-xs text-slate-500">Lang: {selectedAgentData.language || 'en-US'}</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-lg">
                      <p className="text-sm text-slate-600 italic">
                        "{selectedAgentData.system_prompt || 'No system prompt defined.'}"
                      </p>
                    </div>
                  </div>
                )}

                {/* Start Call Button */}
                {callState === 'idle' && (
                  <Button 
                    className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white text-base font-semibold"
                    onClick={startCall}
                    disabled={!selectedAgent || isLoadingAgents}
                  >
                    <Phone className="w-5 h-5 mr-2" />
                    Start Call
                  </Button>
                )}

                {callState === 'active' && (
                  <Button 
                    className="w-full h-12 bg-red-600 hover:bg-red-700 text-white text-base font-semibold"
                    onClick={endCall}
                  >
                    <Square className="w-5 h-5 mr-2 fill-current" />
                    End Call
                  </Button>
                )}

                {callState === 'ended' && (
                  <Button 
                    className="w-full h-12"
                    variant="outline"
                    onClick={() => {
                      setCallState('idle');
                      setMessages([]);
                      setCallDuration(0);
                      setSummary(null);
                      setIsRecording(false);
                      setIsProcessing(false);
                    }}
                  >
                    Reset Simulator
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Live Transcript */}
          <Card className="min-h-[600px] flex flex-col">
            <CardContent className="p-6 flex-1 flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${callState === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                  <span className="font-semibold text-slate-900">Live Transcript</span>
                </div>
                <div className="flex items-center gap-4">
                  {callState === 'active' && (
                    <div className="flex items-center gap-2 text-slate-600">
                      <Clock className="w-4 h-4" />
                      <span className="font-mono text-sm">{formatDuration(callDuration)}</span>
                    </div>
                  )}
                  <Mic className="w-5 h-5 text-slate-400" />
                </div>
              </div>

              {/* Transcript Area */}
              {callState === 'idle' && (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <Phone className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500">Ready to connect...</p>
                  </div>
                </div>
              )}

              {callState === 'ringing' && (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <Phone className="w-16 h-16 text-emerald-500 mx-auto mb-4 animate-pulse" />
                    <p className="text-slate-700 font-medium">Connecting...</p>
                  </div>
                </div>
              )}

              {(callState === 'active' || callState === 'ended') && (
                <>
                  <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                    {messages.map((msg, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center gap-2">
                          {msg.role === 'agent' ? (
                            <Bot className="w-4 h-4 text-violet-600" />
                          ) : (
                            <User className="w-4 h-4 text-slate-600" />
                          )}
                          <span className="text-xs font-medium text-slate-500">
                            {msg.role === 'agent' ? 'AI Agent' : 'Caller'}
                          </span>
                          <span className="text-xs text-slate-400">{msg.time.toLocaleTimeString()}</span>
                        </div>
                        <p className="text-sm text-slate-700 ml-6">{msg.text}</p>
                      </div>
                    ))}
                  </div>

                  {/* Voice Input Area */}
                  {callState === 'active' && (
                    <div className="space-y-3 pt-4 border-t border-slate-200">
                      <div className="flex flex-col items-center gap-3">
                        <div className={`w-20 h-20 rounded-full flex items-center justify-center ${
                          isRecording 
                            ? 'bg-red-600 animate-pulse' 
                            : 'bg-violet-600'
                        }`}>
                          {isProcessing ? (
                            <Loader2 className="w-8 h-8 animate-spin text-white" />
                          ) : (
                            <Mic className="w-8 h-8 text-white" />
                          )}
                        </div>
                        <p className="text-sm text-slate-600">
                          {isProcessing ? 'Processing...' : isRecording ? 'Listening...' : 'Ready to listen'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Summary */}
                  {callState === 'ended' && summary && (
                    <div className="pt-4 border-t border-slate-200 space-y-4">
                      <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-violet-600" />
                        Call Summary
                      </h3>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-3 rounded-lg bg-slate-50">
                          <p className="text-xs text-slate-600 mb-1">Duration</p>
                          <p className="text-lg font-bold text-slate-900">{formatDuration(summary.duration)}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-emerald-50">
                          <p className="text-xs text-emerald-700 mb-1">Outcome</p>
                          <p className="text-sm font-semibold text-emerald-900">{summary.outcome}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-blue-50">
                          <p className="text-xs text-blue-700 mb-1">Sentiment</p>
                          <p className="text-sm font-semibold text-blue-900">{summary.sentiment}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}