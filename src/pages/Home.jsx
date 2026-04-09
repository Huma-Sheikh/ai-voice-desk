import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { 
  Phone, Calendar, Users, BarChart3, Zap, Shield, 
  Play, ArrowRight, CheckCircle2, Star, PhoneCall,
  Clock, TrendingUp, Bot, Sparkles, Globe, Headphones
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import InteractiveDemo from '@/components/InteractiveDemo';

export default function Home() {
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  const features = [
    {
      icon: PhoneCall,
      title: "24/7 Call Handling",
      description: "Never miss a call. Your AI receptionist answers every call instantly, day or night."
    },
    {
      icon: Calendar,
      title: "Smart Scheduling",
      description: "Automatically books, reschedules, and manages appointments with calendar sync."
    },
    {
      icon: Users,
      title: "Lead Qualification",
      description: "Captures and scores leads with custom questions tailored to your business."
    },
    {
      icon: Globe,
      title: "Multilingual Support",
      description: "Speaks 30+ languages fluently, serving your diverse customer base."
    },
    {
      icon: Zap,
      title: "Instant Transfers",
      description: "Seamlessly transfers complex calls to your team when needed."
    },
    {
      icon: Shield,
      title: "Enterprise Security",
      description: "GDPR compliant with end-to-end encryption and SOC 2 certification."
    }
  ];

  const stats = [
    { value: "10M+", label: "Calls Handled" },
    { value: "98%", label: "Satisfaction Rate" },
    { value: "5,000+", label: "Businesses Trust Us" },
    { value: "50%", label: "Cost Reduction" }
  ];

  const testimonials = [
    {
      quote: "Kallee reduced our missed calls by 95%. It's like having a perfect receptionist who never takes a break.",
      author: "Sarah Chen",
      role: "Operations Director",
      company: "MedFirst Clinic",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face"
    },
    {
      quote: "We've booked 3x more appointments since implementing Kallee. The ROI was immediate.",
      author: "Michael Torres",
      role: "Owner",
      company: "Torres Real Estate",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face"
    },
    {
      quote: "Our restaurant handles 200+ reservation calls daily without any staff involvement. Game changer.",
      author: "Emma Williams",
      role: "General Manager",
      company: "The Golden Fork",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face"
    }
  ];

  const useCases = [
    {
      industry: "Healthcare",
      icon: "🏥",
      description: "Patient scheduling, prescription refills, appointment reminders"
    },
    {
      industry: "Real Estate",
      icon: "🏠",
      description: "Property inquiries, showing bookings, lead qualification"
    },
    {
      industry: "Restaurants",
      icon: "🍽️",
      description: "Reservations, takeout orders, hours & menu questions"
    },
    {
      industry: "Professional Services",
      icon: "💼",
      description: "Consultation booking, client intake, support routing"
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <Headphones className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900">Kallee</span>
            </div>
            
            <div className="hidden md:flex items-center gap-8">
              <Link to={createPageUrl('Product')} className="text-slate-600 hover:text-slate-900 transition-colors font-medium">Product</Link>
              <Link to={createPageUrl('UseCases')} className="text-slate-600 hover:text-slate-900 transition-colors font-medium">Use Cases</Link>
              <Link to={createPageUrl('Pricing')} className="text-slate-600 hover:text-slate-900 transition-colors font-medium">Pricing</Link>
              <Link to={createPageUrl('Blog')} className="text-slate-600 hover:text-slate-900 transition-colors font-medium">Blog</Link>
              <Link to={createPageUrl('FAQ')} className="text-slate-600 hover:text-slate-900 transition-colors font-medium">FAQ</Link>
              <Link to={createPageUrl('Onboarding')} className="text-amber-600 hover:text-amber-700 transition-colors font-medium">Setup Wizard</Link>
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

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge className="bg-violet-100 text-violet-700 hover:bg-violet-100 mb-6 py-1.5 px-4 text-sm font-medium">
                <Sparkles className="w-4 h-4 mr-2" />
                Trusted by 5,000+ businesses
              </Badge>
              
              <h1 className="text-5xl lg:text-6xl font-bold text-slate-900 leading-tight mb-6">
                Your AI Receptionist That Never 
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600"> Sleeps</span>
              </h1>
              
              <p className="text-xl text-slate-600 mb-8 leading-relaxed">
                Answer every call, book appointments, qualify leads, and delight customers — automatically. 
                Kallee handles your phones 24/7 with human-like conversations.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <Link to={createPageUrl('Dashboard')}>
                  <Button size="lg" className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-semibold px-8 h-14 text-lg w-full sm:w-auto">
                    Start Free Trial
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                <Link to={createPageUrl('Contact')}>
                  <Button size="lg" variant="outline" className="border-2 border-slate-200 hover:border-slate-300 font-semibold px-8 h-14 text-lg w-full sm:w-auto">
                    <Play className="w-5 h-5 mr-2" />
                    Watch Demo
                  </Button>
                </Link>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <img
                      key={i}
                      src={`https://images.unsplash.com/photo-${1500000000000 + i * 10000000}?w=40&h=40&fit=crop&crop=face`}
                      alt=""
                      className="w-10 h-10 rounded-full border-2 border-white"
                      onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=User+${i}&background=6366f1&color=fff`; }}
                    />
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-1 mb-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-600">4.9/5 from 2,000+ reviews</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="relative bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 shadow-2xl">
                <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-2xl opacity-20 blur-2xl" />
                <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl opacity-20 blur-2xl" />
                
                {/* Call Interface Mock */}
                <div className="bg-slate-800/50 rounded-2xl p-6 mb-4 border border-slate-700">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center">
                        <Bot className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-white font-semibold">Kallee</p>
                        <p className="text-emerald-400 text-sm flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          Active Call
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400 text-sm">Duration</p>
                      <p className="text-white font-mono">02:34</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="bg-slate-700/50 rounded-xl p-3">
                      <p className="text-slate-400 text-xs mb-1">Caller</p>
                      <p className="text-white text-sm">"I'd like to book an appointment for next Tuesday"</p>
                    </div>
                    <div className="bg-violet-600/20 rounded-xl p-3 border border-violet-500/30">
                      <p className="text-violet-400 text-xs mb-1">AI Response</p>
                      <p className="text-white text-sm">"Absolutely! I have availability at 10 AM and 2 PM on Tuesday. Which works better for you?"</p>
                    </div>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 text-center">
                    <p className="text-2xl font-bold text-white">847</p>
                    <p className="text-slate-400 text-xs">Calls Today</p>
                  </div>
                  <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 text-center">
                    <p className="text-2xl font-bold text-emerald-400">98%</p>
                    <p className="text-slate-400 text-xs">Resolved</p>
                  </div>
                  <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 text-center">
                    <p className="text-2xl font-bold text-violet-400">156</p>
                    <p className="text-slate-400 text-xs">Booked</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-12 bg-gradient-to-r from-violet-600 to-indigo-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="text-center"
              >
                <p className="text-4xl md:text-5xl font-bold text-white mb-2">{stat.value}</p>
                <p className="text-violet-200">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Demo */}
      <section className="py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <InteractiveDemo />
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-4 sm:px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 mb-4">
              Powerful Features
            </Badge>
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Everything you need to automate your phones
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              From answering calls to booking appointments, Kallee handles it all with precision.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 group"
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-7 h-7 text-violet-600" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 mb-4">
              Built For Your Industry
            </Badge>
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Trusted across industries
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Kallee adapts to your business needs with industry-specific configurations.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {useCases.map((useCase, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-gradient-to-br from-slate-50 to-white rounded-2xl p-6 border border-slate-200 hover:border-violet-300 hover:shadow-lg transition-all cursor-pointer group"
              >
                <span className="text-4xl mb-4 block">{useCase.icon}</span>
                <h3 className="text-lg font-semibold text-slate-900 mb-2 group-hover:text-violet-600 transition-colors">
                  {useCase.industry}
                </h3>
                <p className="text-slate-600 text-sm">{useCase.description}</p>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link to={createPageUrl('UseCases')}>
              <Button variant="outline" size="lg" className="font-semibold">
                Explore All Use Cases
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4 sm:px-6 bg-gradient-to-br from-slate-900 to-slate-800">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="bg-violet-500/20 text-violet-300 hover:bg-violet-500/20 mb-4">
              Customer Stories
            </Badge>
            <h2 className="text-4xl font-bold text-white mb-4">
              Loved by businesses everywhere
            </h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              See how companies are transforming their customer experience with Kallee.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-white text-lg mb-6 leading-relaxed">"{testimonial.quote}"</p>
                <div className="flex items-center gap-4">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.author}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-white font-semibold">{testimonial.author}</p>
                    <p className="text-slate-400 text-sm">{testimonial.role}, {testimonial.company}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
              Ready to never miss a call again?
            </h2>
            <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto">
              Join 5,000+ businesses using Kallee to handle calls, book appointments, and grow their business 24/7.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={createPageUrl('Dashboard')}>
                <Button size="lg" className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-semibold px-10 h-14 text-lg">
                  Start Your Free Trial
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to={createPageUrl('Contact')}>
                <Button size="lg" variant="outline" className="border-2 font-semibold px-10 h-14 text-lg">
                  Book a Demo
                </Button>
              </Link>
            </div>
            <p className="text-slate-500 mt-6">No credit card required • 14-day free trial • Cancel anytime</p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-5 gap-12 mb-12">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                  <Headphones className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">Kallee</span>
              </div>
              <p className="text-slate-400 mb-6 max-w-sm">
                The AI receptionist platform that handles calls, books appointments, and qualifies leads 24/7.
              </p>
              <div className="flex items-center gap-4">
                <a href="#" className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-3 text-slate-400">
                <li><Link to={createPageUrl('Product')} className="hover:text-white transition-colors">Features</Link></li>
                <li><Link to={createPageUrl('Pricing')} className="hover:text-white transition-colors">Pricing</Link></li>
                <li><Link to={createPageUrl('UseCases')} className="hover:text-white transition-colors">Use Cases</Link></li>
                <li><Link to={createPageUrl('Blog')} className="hover:text-white transition-colors">Blog</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-3 text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><Link to={createPageUrl('Contact')} className="hover:text-white transition-colors">Contact</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-3 text-slate-400">
                <li><Link to={createPageUrl('FAQ')} className="hover:text-white transition-colors">FAQ</Link></li>
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-slate-500 text-sm">© 2025 Kallee. All rights reserved.</p>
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