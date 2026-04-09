import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Square, Bot, User, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function InteractiveDemo() {
  const [isActive, setIsActive] = useState(false);
  const [messages, setMessages] = useState([]);
  const [selectedScenario, setSelectedScenario] = useState('appointment');

  const scenarios = [
    { id: 'appointment', label: '📅 Book Appointment', icon: '📅' },
    { id: 'hours', label: '🕐 Ask About Hours', icon: '🕐' },
    { id: 'pricing', label: '💰 Pricing Inquiry', icon: '💰' },
  ];

  const demoFlows = {
    appointment: [
      { role: 'agent', text: "Good morning! Thank you for calling Acme Healthcare. This is Sarah, your virtual assistant. How may I help you today?" },
      { role: 'user', text: "I'd like to book an appointment" },
      { role: 'agent', text: "I'd be happy to help you schedule an appointment. What day works best for you?" },
      { role: 'user', text: "Next Tuesday" },
      { role: 'agent', text: "Perfect! I have availability at 10 AM and 2 PM on Tuesday. Which time would you prefer?" },
      { role: 'user', text: "10 AM works great" },
      { role: 'agent', text: "Excellent! I've booked you for Tuesday at 10 AM. May I have your name and phone number for the appointment?" },
    ],
    hours: [
      { role: 'agent', text: "Good morning! Thank you for calling Acme Healthcare. This is Sarah, your virtual assistant. How may I help you today?" },
      { role: 'user', text: "What are your hours?" },
      { role: 'agent', text: "We're open Monday through Friday from 9 AM to 6 PM, and Saturday from 10 AM to 4 PM. We're closed on Sundays. Is there anything else I can help you with?" },
    ],
    pricing: [
      { role: 'agent', text: "Good morning! Thank you for calling Acme Healthcare. This is Sarah, your virtual assistant. How may I help you today?" },
      { role: 'user', text: "How much does a consultation cost?" },
      { role: 'agent', text: "Our initial consultation fee is $150 for new patients. This includes a comprehensive evaluation. Would you like to schedule a consultation?" },
    ],
  };

  const startDemo = () => {
    setIsActive(true);
    setMessages([]);
    
    const flow = demoFlows[selectedScenario];
    let index = 0;

    const showNextMessage = () => {
      if (index < flow.length) {
        setMessages(prev => [...prev, flow[index]]);
        index++;
        setTimeout(showNextMessage, flow[index - 1].role === 'agent' ? 2000 : 1500);
      } else {
        setTimeout(() => setIsActive(false), 2000);
      }
    };

    setTimeout(showNextMessage, 500);
  };

  const stopDemo = () => {
    setIsActive(false);
    setMessages([]);
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-6 sm:p-12 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute -top-20 -right-20 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl" />
      <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl" />

      <div className="relative grid lg:grid-cols-2 gap-8 items-center">
        {/* Left: Demo Interface */}
        <div>
          <Badge className="bg-violet-500/20 text-violet-300 hover:bg-violet-500/20 mb-6 text-sm">
            <Sparkles className="w-3 h-3 mr-2" />
            Interactive Demo
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Try it yourself, right now
          </h2>
          <p className="text-lg text-slate-400 mb-8">
            Experience how VoiceDesk AI handles real conversations. Select a scenario and watch the magic happen.
          </p>

          {/* Scenario Selection */}
          <div className="space-y-3 mb-8">
            <p className="text-sm font-semibold text-slate-300 mb-3">Choose a scenario:</p>
            {scenarios.map((scenario) => (
              <button
                key={scenario.id}
                onClick={() => !isActive && setSelectedScenario(scenario.id)}
                disabled={isActive}
                className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                  selectedScenario === scenario.id
                    ? 'border-violet-500 bg-violet-500/10'
                    : 'border-slate-700 hover:border-slate-600 bg-slate-800/50'
                } ${isActive ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <span className="text-white font-medium flex items-center gap-2">
                  <span className="text-2xl">{scenario.icon}</span>
                  {scenario.label}
                </span>
              </button>
            ))}
          </div>

          {/* Controls */}
          {!isActive ? (
            <Button
              onClick={startDemo}
              size="lg"
              className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white w-full sm:w-auto px-8 h-14 text-lg"
            >
              <Play className="w-5 h-5 mr-2" />
              Start Demo
            </Button>
          ) : (
            <Button
              onClick={stopDemo}
              size="lg"
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-800 w-full sm:w-auto px-8 h-14 text-lg"
            >
              <Square className="w-5 h-5 mr-2" />
              Stop Demo
            </Button>
          )}
        </div>

        {/* Right: Conversation Display */}
        <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-6 h-[400px] sm:h-[500px] flex flex-col">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-700">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-semibold">Sarah - AI Agent</p>
              <p className="text-emerald-400 text-sm flex items-center gap-1">
                {isActive && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />}
                {isActive ? 'Active Call' : 'Ready'}
              </p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            <AnimatePresence>
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'agent' && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-slate-700 text-white'
                      : 'bg-violet-600/20 text-white border border-violet-500/30'
                  }`}>
                    <p className="text-sm">{msg.text}</p>
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-slate-300" />
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {messages.length === 0 && (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                Select a scenario and click "Start Demo" to begin
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}