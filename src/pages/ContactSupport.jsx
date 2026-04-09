import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Send, ArrowLeft, HelpCircle, MessageSquare, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { toast } from 'sonner';

export default function ContactSupport() {
  const [sending, setSending] = useState(false);
  const [formData, setFormData] = useState({
    subject: '',
    category: '',
    message: ''
  });

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.subject || !formData.category || !formData.message) {
      toast.error('Please fill in all fields');
      return;
    }

    setSending(true);
    try {
      await base44.integrations.Core.SendEmail({
        to: 'support@kallee.io',
        subject: `[Support] ${formData.category}: ${formData.subject}`,
        body: `
Support Request from Kallee Dashboard

User: ${user?.full_name || 'Unknown'}
Email: ${user?.email || 'Unknown'}
Category: ${formData.category}
Subject: ${formData.subject}

Message:
${formData.message}

---
Sent from Kallee Dashboard
        `.trim()
      });

      toast.success('Your message has been sent! We will get back to you soon.');
      setFormData({ subject: '', category: '', message: '' });
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <DashboardLayout currentPage="ContactSupport">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link to={createPageUrl('Dashboard')}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Contact Support</h1>
            <p className="text-slate-600">We're here to help! Send us a message and we'll respond as soon as possible.</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-violet-600" />
              Send us a message
            </CardTitle>
            <CardDescription>
              Describe your issue or question and our team will get back to you.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* User info (read-only) */}
              <div className="bg-slate-50 rounded-lg p-4 space-y-2">
                <Label className="text-slate-500 text-sm">Your account</Label>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white font-medium">
                    {user?.full_name?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{user?.full_name || 'User'}</p>
                    <p className="text-sm text-slate-500">{user?.email || ''}</p>
                  </div>
                </div>
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label>Category</Label>
                <Select 
                  value={formData.category} 
                  onValueChange={(value) => setFormData({...formData, category: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="technical">Technical Issue</SelectItem>
                    <SelectItem value="billing">Billing & Payments</SelectItem>
                    <SelectItem value="feature">Feature Request</SelectItem>
                    <SelectItem value="integration">Integration Help</SelectItem>
                    <SelectItem value="account">Account & Settings</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Subject */}
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input 
                  value={formData.subject}
                  onChange={(e) => setFormData({...formData, subject: e.target.value})}
                  placeholder="Brief description of your issue"
                />
              </div>

              {/* Message */}
              <div className="space-y-2">
                <Label>Message</Label>
                <Textarea 
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  placeholder="Please describe your issue in detail. Include any relevant information that might help us assist you better."
                  rows={6}
                />
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700"
                disabled={sending}
              >
                {sending ? (
                  <>Sending...</>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Message
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Quick help */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                <HelpCircle className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-medium text-slate-900 mb-1">Need quick help?</h3>
                <p className="text-sm text-slate-600 mb-3">
                  Check out our FAQ section for answers to common questions, or email us directly.
                </p>
                <div className="flex gap-3">
                  <Link to={createPageUrl('FAQ')}>
                    <Button variant="outline" size="sm">View FAQ</Button>
                  </Link>
                  <a href="mailto:support@kallee.io">
                    <Button variant="outline" size="sm">
                      <Mail className="w-4 h-4 mr-2" />
                      support@kallee.io
                    </Button>
                  </a>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}