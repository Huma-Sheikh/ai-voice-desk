import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, ArrowLeft, CheckCircle2, Sparkles, 
  Phone, Calendar, Users, Bot, Headphones
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';

export default function Onboarding() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    agentName: '',
    language: 'en',
    voice: 'professional-female',
    tone: 'professional',
    workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
    startTime: '09:00',
    endTime: '17:00',
    afterHoursBehavior: 'message',
    introMessage: '',
    coreScript: '',
    fallbackMessage: '',
    qualificationQuestions: [],
    transferRules: 'complex',
  });

  const steps = [
    {
      title: "Agent Basics",
      description: "Set up your AI agent's identity",
      icon: Bot,
    },
    {
      title: "Working Hours",
      description: "Define when your agent is available",
      icon: Calendar,
    },
    {
      title: "Conversation Script",
      description: "Customize what your agent says",
      icon: Phone,
    },
    {
      title: "Call Handling",
      description: "Set up rules and escalation",
      icon: Users,
    },
    {
      title: "Test Your Agent",
      description: "Try it before going live",
      icon: Sparkles,
    },
  ];

  const voices = [
    { id: 'professional-female', label: 'Professional Female (Sarah)' },
    { id: 'professional-male', label: 'Professional Male (David)' },
    { id: 'friendly-female', label: 'Friendly Female (Emma)' },
    { id: 'friendly-male', label: 'Friendly Male (James)' },
  ];

  const languages = [
    { id: 'en', label: 'English' },
    { id: 'es', label: 'Spanish' },
    { id: 'fr', label: 'French' },
    { id: 'de', label: 'German' },
  ];

  const tones = [
    { id: 'professional', label: 'Professional', desc: 'Formal and business-like' },
    { id: 'friendly', label: 'Friendly', desc: 'Warm and approachable' },
    { id: 'casual', label: 'Casual', desc: 'Relaxed and conversational' },
  ];

  const weekDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete onboarding
      navigate(createPageUrl('Dashboard'));
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50 flex flex-col">
      {/* Header */}
      <div className="p-4 sm:p-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link to={createPageUrl('Home')} className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
              <Headphones className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">VoiceDesk AI</span>
          </Link>
          <Button variant="ghost" onClick={() => navigate(createPageUrl('Dashboard'))}>
            Skip Setup
          </Button>
        </div>
      </div>

      {/* Progress */}
      <div className="px-4 sm:px-6 mb-8">
        <div className="max-w-4xl mx-auto">
          <Progress value={progress} className="h-2 mb-4" />
          <div className="flex justify-between text-sm">
            {steps.map((step, idx) => (
              <div key={idx} className={`flex items-center gap-2 ${idx <= currentStep ? 'text-violet-600' : 'text-slate-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                  idx < currentStep ? 'bg-violet-600 text-white' :
                  idx === currentStep ? 'bg-violet-100 text-violet-600' :
                  'bg-slate-100 text-slate-400'
                }`}>
                  {idx < currentStep ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                </div>
                <span className="hidden sm:inline font-medium">{step.title}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 sm:px-6 pb-12">
        <div className="max-w-2xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="bg-white rounded-3xl shadow-xl p-6 sm:p-12 border border-slate-200">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 flex items-center justify-center">
                    {React.createElement(steps[currentStep].icon, { className: "w-7 h-7 text-violet-600" })}
                  </div>
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">{steps[currentStep].title}</h2>
                    <p className="text-slate-600 mt-1">{steps[currentStep].description}</p>
                  </div>
                </div>

                {/* Step 0: Agent Basics */}
                {currentStep === 0 && (
                  <div className="space-y-6">
                    <div>
                      <Label className="text-base font-semibold mb-2">Agent Name *</Label>
                      <Input
                        value={formData.agentName}
                        onChange={(e) => setFormData({...formData, agentName: e.target.value})}
                        placeholder="e.g., Sarah"
                        className="h-12 text-base"
                      />
                      <p className="text-sm text-slate-500 mt-1">This is how your AI will introduce itself</p>
                    </div>

                    <div>
                      <Label className="text-base font-semibold mb-2">Language *</Label>
                      <Select value={formData.language} onValueChange={(val) => setFormData({...formData, language: val})}>
                        <SelectTrigger className="h-12 text-base">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {languages.map(lang => (
                            <SelectItem key={lang.id} value={lang.id}>{lang.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-base font-semibold mb-2">Voice Selection *</Label>
                      <Select value={formData.voice} onValueChange={(val) => setFormData({...formData, voice: val})}>
                        <SelectTrigger className="h-12 text-base">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {voices.map(v => (
                            <SelectItem key={v.id} value={v.id}>{v.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-base font-semibold mb-2">Conversation Tone *</Label>
                      <div className="grid gap-3">
                        {tones.map((tone) => (
                          <button
                            key={tone.id}
                            onClick={() => setFormData({...formData, tone: tone.id})}
                            className={`p-4 rounded-xl border-2 transition-all text-left ${
                              formData.tone === tone.id
                                ? 'border-violet-500 bg-violet-50'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-medium text-slate-900">{tone.label}</p>
                                <p className="text-sm text-slate-500">{tone.desc}</p>
                              </div>
                              {formData.tone === tone.id && (
                                <CheckCircle2 className="w-5 h-5 text-violet-600" />
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 1: Working Hours */}
                {currentStep === 1 && (
                  <div className="space-y-6">
                    <div>
                      <Label className="text-base font-semibold mb-3">Working Days *</Label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {weekDays.map((day) => (
                          <button
                            key={day}
                            onClick={() => {
                              const days = formData.workingDays.includes(day)
                                ? formData.workingDays.filter(d => d !== day)
                                : [...formData.workingDays, day];
                              setFormData({...formData, workingDays: days});
                            }}
                            className={`p-3 rounded-lg border-2 font-medium transition-all ${
                              formData.workingDays.includes(day)
                                ? 'border-violet-500 bg-violet-50 text-violet-700'
                                : 'border-slate-200 text-slate-600 hover:border-slate-300'
                            }`}
                          >
                            {day.charAt(0).toUpperCase() + day.slice(1, 3)}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-base font-semibold mb-2">Start Time *</Label>
                        <Input
                          type="time"
                          value={formData.startTime}
                          onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                          className="h-12 text-base"
                        />
                      </div>
                      <div>
                        <Label className="text-base font-semibold mb-2">End Time *</Label>
                        <Input
                          type="time"
                          value={formData.endTime}
                          onChange={(e) => setFormData({...formData, endTime: e.target.value})}
                          className="h-12 text-base"
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-base font-semibold mb-3">After-Hours Behavior *</Label>
                      <div className="space-y-2">
                        {[
                          { id: 'message', label: 'Play message & take voicemail', desc: 'Best for most businesses' },
                          { id: 'reject', label: 'Reject call', desc: 'Caller will hear busy signal' },
                          { id: 'forward', label: 'Forward to emergency line', desc: 'Requires phone number setup' },
                        ].map((option) => (
                          <button
                            key={option.id}
                            onClick={() => setFormData({...formData, afterHoursBehavior: option.id})}
                            className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                              formData.afterHoursBehavior === option.id
                                ? 'border-violet-500 bg-violet-50'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-medium text-slate-900">{option.label}</p>
                                <p className="text-sm text-slate-500">{option.desc}</p>
                              </div>
                              {formData.afterHoursBehavior === option.id && (
                                <CheckCircle2 className="w-5 h-5 text-violet-600" />
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 2: Conversation Script */}
                {currentStep === 2 && (
                  <div className="space-y-6">
                    <div>
                      <Label className="text-base font-semibold mb-2">Intro Message *</Label>
                      <Textarea
                        value={formData.introMessage}
                        onChange={(e) => setFormData({...formData, introMessage: e.target.value})}
                        placeholder="Thank you for calling [Business]. This is [Agent Name], how can I help you today?"
                        className="min-h-24 text-base"
                      />
                      <p className="text-sm text-slate-500 mt-1">First thing callers will hear</p>
                    </div>

                    <div>
                      <Label className="text-base font-semibold mb-2">Core Instructions *</Label>
                      <Textarea
                        value={formData.coreScript}
                        onChange={(e) => setFormData({...formData, coreScript: e.target.value})}
                        placeholder="You are a helpful assistant for [Business]. Your main tasks are to answer questions, schedule appointments, and collect contact information..."
                        className="min-h-32 text-base"
                        rows={6}
                      />
                      <p className="text-sm text-slate-500 mt-1">Guide your agent's behavior and capabilities</p>
                    </div>

                    <div>
                      <Label className="text-base font-semibold mb-2">Fallback Response</Label>
                      <Textarea
                        value={formData.fallbackMessage}
                        onChange={(e) => setFormData({...formData, fallbackMessage: e.target.value})}
                        placeholder="I'm not sure I understand. Let me transfer you to someone who can help."
                        className="min-h-20 text-base"
                      />
                      <p className="text-sm text-slate-500 mt-1">Used when agent doesn't know how to respond</p>
                    </div>
                  </div>
                )}

                {/* Step 3: Call Handling */}
                {currentStep === 3 && (
                  <div className="space-y-6">
                    <div>
                      <Label className="text-base font-semibold mb-3">Transfer Rules *</Label>
                      <div className="space-y-2">
                        {[
                          { id: 'never', label: 'Never transfer', desc: 'Agent handles all calls' },
                          { id: 'request', label: 'On request only', desc: 'Transfer when caller asks' },
                          { id: 'complex', label: 'Complex issues', desc: 'Transfer difficult situations' },
                        ].map((option) => (
                          <button
                            key={option.id}
                            onClick={() => setFormData({...formData, transferRules: option.id})}
                            className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                              formData.transferRules === option.id
                                ? 'border-violet-500 bg-violet-50'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-medium text-slate-900">{option.label}</p>
                                <p className="text-sm text-slate-500">{option.desc}</p>
                              </div>
                              {formData.transferRules === option.id && (
                                <CheckCircle2 className="w-5 h-5 text-violet-600" />
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="bg-violet-50 border border-violet-200 rounded-xl p-4">
                      <h4 className="font-semibold text-violet-900 mb-2">📋 Quick Tips</h4>
                      <ul className="text-sm text-violet-700 space-y-1">
                        <li>• Agent will collect name, email, and phone automatically</li>
                        <li>• Appointments sync with your calendar</li>
                        <li>• All calls are recorded and transcribed</li>
                        <li>• You can customize these rules later</li>
                      </ul>
                    </div>
                  </div>
                )}

                {/* Step 4: Test Agent */}
                {currentStep === 4 && (
                  <div className="space-y-6">
                    <div className="text-center py-8">
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center mx-auto mb-4">
                        <Sparkles className="w-10 h-10 text-white" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-900 mb-2">Your Agent is Ready!</h3>
                      <p className="text-slate-600 mb-6">Test it now with a simulated call</p>
                      
                      <Link to={createPageUrl('CallSimulator')}>
                        <Button size="lg" className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white">
                          <Play className="w-5 h-5 mr-2" />
                          Start Test Call
                        </Button>
                      </Link>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-6 space-y-4">
                      <h4 className="font-semibold text-slate-900">What to Test:</h4>
                      <ul className="space-y-3 text-slate-700">
                        <li className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span>Try booking an appointment</span>
                        </li>
                        <li className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span>Ask about your business hours</span>
                        </li>
                        <li className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span>Test how it handles unclear questions</span>
                        </li>
                        <li className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span>Verify the tone and personality</span>
                        </li>
                      </ul>
                    </div>

                    <p className="text-center text-sm text-slate-500">
                      You can skip testing and go live, or come back to test later
                    </p>
                  </div>
                )}

                {/* Navigation */}
                <div className="flex items-center justify-between mt-10 pt-6 border-t border-slate-200">
                  <Button
                    variant="ghost"
                    onClick={handleBack}
                    disabled={currentStep === 0}
                    className="text-base"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                  <Button
                    onClick={handleNext}
                    disabled={
                      (currentStep === 0 && !formData.agentName) ||
                      (currentStep === 1 && formData.workingDays.length === 0) ||
                      (currentStep === 2 && (!formData.introMessage || !formData.coreScript))
                    }
                    className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white px-8 h-12 text-base"
                  >
                    {currentStep === steps.length - 1 ? 'Go to Dashboard' : 'Continue'}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}