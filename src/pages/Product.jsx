import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { 
  Phone, Calendar, Users, BarChart3, Zap, Shield, 
  ArrowRight, CheckCircle2, Bot, Mic, Brain, 
  MessageSquare, Clock, Globe, Headphones, Settings,
  PhoneIncoming, PhoneOutgoing, Voicemail, FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Product() {
  const coreFeatures = [
    {
      icon: PhoneIncoming,
      title: "Inbound Call Handling",
      description: "Every incoming call is answered within 2 rings. Your AI agent greets callers professionally and handles their needs.",
      details: [
        "Instant call pickup - no hold times",
        "Custom greetings per time of day",
        "Caller ID recognition for returning callers",
        "Seamless call routing when needed"
      ]
    },
    {
      icon: Brain,
      title: "Natural Conversations",
      description: "Powered by advanced AI, your virtual receptionist understands context and responds naturally.",
      details: [
        "Human-like voice synthesis",
        "Context-aware responses",
        "Handles interruptions gracefully",
        "Remembers conversation history"
      ]
    },
    {
      icon: Calendar,
      title: "Smart Scheduling",
      description: "Automatically manage appointments with real-time calendar integration.",
      details: [
        "Syncs with Google Calendar, Outlook",
        "Checks availability in real-time",
        "Sends confirmation messages",
        "Handles rescheduling & cancellations"
      ]
    },
    {
      icon: Users,
      title: "Lead Qualification",
      description: "Capture and score leads with customizable qualification questions.",
      details: [
        "Custom intake questions",
        "Automatic lead scoring",
        "CRM integration",
        "Instant lead notifications"
      ]
    }
  ];

  const voiceCapabilities = [
    { icon: Mic, label: "15+ Natural Voices", desc: "Male, female, various accents" },
    { icon: Globe, label: "30+ Languages", desc: "Multilingual support built-in" },
    { icon: MessageSquare, label: "Custom Scripts", desc: "Tailored to your business" },
    { icon: Settings, label: "Tone Control", desc: "Professional to friendly" }
  ];

  const technicalSpecs = [
    { label: "Response Latency", value: "<500ms" },
    { label: "Uptime SLA", value: "99.99%" },
    { label: "Call Quality", value: "HD Audio" },
    { label: "Concurrent Calls", value: "Unlimited" },
    { label: "API Rate Limit", value: "10,000/min" },
    { label: "Data Retention", value: "Configurable" }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to={createPageUrl('Home')} className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <Headphones className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900">VoiceDesk AI</span>
            </Link>
            
            <div className="hidden md:flex items-center gap-8">
              <Link to={createPageUrl('Product')} className="text-violet-600 font-medium">Product</Link>
              <Link to={createPageUrl('UseCases')} className="text-slate-600 hover:text-slate-900 transition-colors font-medium">Use Cases</Link>
              <Link to={createPageUrl('Pricing')} className="text-slate-600 hover:text-slate-900 transition-colors font-medium">Pricing</Link>
              <Link to={createPageUrl('FAQ')} className="text-slate-600 hover:text-slate-900 transition-colors font-medium">FAQ</Link>
            </div>

            <div className="flex items-center gap-3">
              <Link to={createPageUrl('Dashboard')}>
                <Button variant="ghost" className="text-slate-600 font-medium">Sign In</Button>
              </Link>
              <Link to={createPageUrl('Dashboard')}>
                <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-medium px-6">
                  Start Free Trial
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge className="bg-violet-100 text-violet-700 hover:bg-violet-100 mb-6 py-1.5 px-4 text-sm font-medium">
              Product Overview
            </Badge>
            <h1 className="text-5xl lg:text-6xl font-bold text-slate-900 mb-6 max-w-4xl mx-auto leading-tight">
              AI-Powered Voice Agents for Modern Businesses
            </h1>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto mb-10">
              VoiceDesk AI combines cutting-edge speech recognition, natural language processing, 
              and voice synthesis to deliver human-like phone conversations at scale.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={createPageUrl('Dashboard')}>
                <Button size="lg" className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-semibold px-8 h-14 text-lg">
                  Start Free Trial
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to={createPageUrl('Contact')}>
                <Button size="lg" variant="outline" className="border-2 font-semibold px-8 h-14 text-lg">
                  Schedule Demo
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Core Features */}
      <section className="py-24 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 mb-4">
              Core Capabilities
            </Badge>
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Built for every conversation
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              From simple inquiries to complex scheduling, VoiceDesk AI handles it all.
            </p>
          </motion.div>

          <div className="space-y-24">
            {coreFeatures.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className={`grid lg:grid-cols-2 gap-12 items-center ${idx % 2 === 1 ? 'lg:flex-row-reverse' : ''}`}
              >
                <div className={idx % 2 === 1 ? 'lg:order-2' : ''}>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 flex items-center justify-center mb-6">
                    <feature.icon className="w-8 h-8 text-violet-600" />
                  </div>
                  <h3 className="text-3xl font-bold text-slate-900 mb-4">{feature.title}</h3>
                  <p className="text-lg text-slate-600 mb-6">{feature.description}</p>
                  <ul className="space-y-3">
                    {feature.details.map((detail, i) => (
                      <li key={i} className="flex items-center gap-3 text-slate-700">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className={`bg-gradient-to-br from-slate-100 to-slate-50 rounded-3xl p-8 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                  <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
                    <div className="h-64 flex items-center justify-center">
                      <div className="w-32 h-32 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center animate-pulse">
                        <feature.icon className="w-16 h-16 text-white" />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Voice Capabilities */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 mb-4">
              Voice Technology
            </Badge>
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Voices that sound human
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Choose from a variety of natural-sounding voices and customize the personality of your AI agent.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {voiceCapabilities.map((cap, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white rounded-2xl p-6 border border-slate-200 hover:border-violet-300 hover:shadow-lg transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 flex items-center justify-center mb-4">
                  <cap.icon className="w-6 h-6 text-violet-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-1">{cap.label}</h3>
                <p className="text-slate-600 text-sm">{cap.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* Voice Demo */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 lg:p-12">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h3 className="text-3xl font-bold text-white mb-4">Hear the difference</h3>
                <p className="text-slate-400 text-lg mb-6">
                  Our AI voices are indistinguishable from human receptionists. Listen to sample conversations and experience the natural flow.
                </p>
                <div className="space-y-4">
                  {['Professional Female', 'Friendly Male', 'Neutral Accent'].map((voice, idx) => (
                    <div key={idx} className="flex items-center gap-4 bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                      <button className="w-12 h-12 rounded-full bg-violet-600 hover:bg-violet-700 transition-colors flex items-center justify-center flex-shrink-0">
                        <svg className="w-5 h-5 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </button>
                      <div className="flex-1">
                        <p className="text-white font-medium">{voice}</p>
                        <p className="text-slate-500 text-sm">Sample greeting</p>
                      </div>
                      <div className="hidden sm:flex items-center gap-1">
                        {[...Array(20)].map((_, i) => (
                          <div key={i} className="w-1 bg-violet-500/30 rounded-full" style={{ height: `${Math.random() * 24 + 8}px` }} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-white font-medium">Sample Transcript</p>
                    <p className="text-slate-500 text-sm">Medical Office Example</p>
                  </div>
                </div>
                <div className="space-y-4 text-sm">
                  <div className="bg-slate-700/50 rounded-xl p-3">
                    <p className="text-slate-400 text-xs mb-1">AI Agent</p>
                    <p className="text-white">"Good morning, thank you for calling Dr. Smith's office. This is Sarah, your virtual assistant. How may I help you today?"</p>
                  </div>
                  <div className="bg-violet-600/20 rounded-xl p-3 border border-violet-500/30">
                    <p className="text-violet-400 text-xs mb-1">Caller</p>
                    <p className="text-white">"Hi, I need to schedule a checkup appointment."</p>
                  </div>
                  <div className="bg-slate-700/50 rounded-xl p-3">
                    <p className="text-slate-400 text-xs mb-1">AI Agent</p>
                    <p className="text-white">"Of course! I'd be happy to help you with that. I have availability next Tuesday at 10 AM or Thursday at 2 PM. Which would work better for you?"</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technical Specs */}
      <section className="py-24 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="bg-violet-100 text-violet-700 hover:bg-violet-100 mb-4">
              Enterprise Grade
            </Badge>
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Built for reliability
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Enterprise-grade infrastructure that scales with your business.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-6">
            {technicalSpecs.map((spec, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white rounded-2xl p-6 text-center border border-slate-200"
              >
                <p className="text-2xl font-bold text-violet-600 mb-1">{spec.value}</p>
                <p className="text-slate-600 text-sm">{spec.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-slate-900 mb-6">
              Ready to transform your phone experience?
            </h2>
            <p className="text-xl text-slate-600 mb-10">
              Start your free trial today and see how VoiceDesk AI can help your business.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={createPageUrl('Dashboard')}>
                <Button size="lg" className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-semibold px-10 h-14 text-lg">
                  Start Free Trial
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to={createPageUrl('Pricing')}>
                <Button size="lg" variant="outline" className="border-2 font-semibold px-10 h-14 text-lg">
                  View Pricing
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <Headphones className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">VoiceDesk AI</span>
            </div>
            <p className="text-slate-500 text-sm">© 2025 VoiceDesk AI. All rights reserved.</p>
            <div className="flex items-center gap-6 text-slate-500 text-sm">
              <span className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                SOC 2 Certified
              </span>
              <span className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                GDPR Compliant
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}