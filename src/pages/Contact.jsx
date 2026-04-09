import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { 
  ArrowRight, Headphones, Shield, Mail, Phone,
  MapPin, Clock, Send, CheckCircle2, MessageSquare,
  Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    company: '',
    phone: '',
    interest: '',
    message: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const contactInfo = [
    {
      icon: Mail,
      title: "Email Us",
      info: "hello@voicedeskai.com",
      subtext: "We respond within 24 hours"
    },
    {
      icon: Phone,
      title: "Call Us",
      info: "+1 (888) 555-0123",
      subtext: "Mon-Fri, 9am-6pm EST"
    },
    {
      icon: MapPin,
      title: "Visit Us",
      info: "123 AI Boulevard, Suite 500",
      subtext: "San Francisco, CA 94105"
    }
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
              <Link to={createPageUrl('Product')} className="text-slate-600 hover:text-slate-900 transition-colors font-medium">Product</Link>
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
      <section className="pt-32 pb-16 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge className="bg-violet-100 text-violet-700 hover:bg-violet-100 mb-6 py-1.5 px-4 text-sm font-medium">
              Get in Touch
            </Badge>
            <h1 className="text-5xl font-bold text-slate-900 mb-6">
              Let's talk about your needs
            </h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Whether you're ready to get started or just want to learn more, 
              we're here to help you transform your phone experience.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="pb-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Contact Info */}
            <div className="space-y-8">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Get in touch</h2>
                <p className="text-slate-600 mb-8">
                  Have questions about VoiceDesk AI? Want to see a custom demo? 
                  Reach out and we'll get back to you quickly.
                </p>
              </motion.div>

              {contactInfo.map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + idx * 0.1 }}
                  className="flex gap-4"
                >
                  <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-6 h-6 text-violet-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{item.title}</h3>
                    <p className="text-slate-900">{item.info}</p>
                    <p className="text-sm text-slate-500">{item.subtext}</p>
                  </div>
                </motion.div>
              ))}

              {/* Quick Actions */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="pt-8 border-t border-slate-200"
              >
                <h3 className="font-semibold text-slate-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <Link to={createPageUrl('Dashboard')} className="flex items-center gap-3 text-violet-600 hover:text-violet-700 font-medium">
                    <ArrowRight className="w-4 h-4" />
                    Start your free trial
                  </Link>
                  <a href="#" className="flex items-center gap-3 text-violet-600 hover:text-violet-700 font-medium">
                    <Calendar className="w-4 h-4" />
                    Book a demo call
                  </a>
                  <a href="#" className="flex items-center gap-3 text-violet-600 hover:text-violet-700 font-medium">
                    <MessageSquare className="w-4 h-4" />
                    Chat with sales
                  </a>
                </div>
              </motion.div>
            </div>

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="lg:col-span-2"
            >
              <div className="bg-slate-50 rounded-3xl p-8 lg:p-12">
                {!submitted ? (
                  <>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Send us a message</h2>
                    <p className="text-slate-600 mb-8">Fill out the form below and we'll get back to you within 24 hours.</p>

                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="firstName">First name</Label>
                          <Input
                            id="firstName"
                            value={formData.firstName}
                            onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                            className="h-12 bg-white"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lastName">Last name</Label>
                          <Input
                            id="lastName"
                            value={formData.lastName}
                            onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                            className="h-12 bg-white"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="email">Work email</Label>
                          <Input
                            id="email"
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                            className="h-12 bg-white"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone number</Label>
                          <Input
                            id="phone"
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => setFormData({...formData, phone: e.target.value})}
                            className="h-12 bg-white"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="company">Company name</Label>
                        <Input
                          id="company"
                          value={formData.company}
                          onChange={(e) => setFormData({...formData, company: e.target.value})}
                          className="h-12 bg-white"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="interest">What are you interested in?</Label>
                        <Select value={formData.interest} onValueChange={(value) => setFormData({...formData, interest: value})}>
                          <SelectTrigger className="h-12 bg-white">
                            <SelectValue placeholder="Select an option" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="demo">Product demo</SelectItem>
                            <SelectItem value="pricing">Pricing information</SelectItem>
                            <SelectItem value="enterprise">Enterprise solutions</SelectItem>
                            <SelectItem value="partnership">Partnership opportunities</SelectItem>
                            <SelectItem value="support">Technical support</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="message">Message</Label>
                        <Textarea
                          id="message"
                          value={formData.message}
                          onChange={(e) => setFormData({...formData, message: e.target.value})}
                          className="min-h-[120px] bg-white"
                          placeholder="Tell us about your needs..."
                          required
                        />
                      </div>

                      <Button 
                        type="submit" 
                        size="lg" 
                        className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-semibold h-14"
                      >
                        Send Message
                        <Send className="w-5 h-5 ml-2" />
                      </Button>

                      <p className="text-sm text-slate-500 text-center">
                        By submitting this form, you agree to our Privacy Policy and Terms of Service.
                      </p>
                    </form>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
                      <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">Message sent!</h2>
                    <p className="text-slate-600 mb-8">
                      Thank you for reaching out. We'll get back to you within 24 hours.
                    </p>
                    <Button 
                      variant="outline"
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({
                          firstName: '',
                          lastName: '',
                          email: '',
                          company: '',
                          phone: '',
                          interest: '',
                          message: ''
                        });
                      }}
                    >
                      Send another message
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 bg-gradient-to-r from-violet-600 to-indigo-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to get started?
          </h2>
          <p className="text-xl text-violet-200 mb-10">
            Join thousands of businesses already using VoiceDesk AI.
          </p>
          <Link to={createPageUrl('Dashboard')}>
            <Button size="lg" className="bg-white text-violet-600 hover:bg-violet-50 font-semibold px-10 h-14 text-lg">
              Start Your Free Trial
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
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
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}