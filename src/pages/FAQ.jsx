import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronDown, ArrowRight, Headphones, Shield, Search,
  Phone, CreditCard, Settings, Lock, Zap, HelpCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const categories = [
    { id: 'all', label: 'All Questions', icon: HelpCircle },
    { id: 'getting-started', label: 'Getting Started', icon: Zap },
    { id: 'features', label: 'Features', icon: Phone },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'technical', label: 'Technical', icon: Settings },
    { id: 'security', label: 'Security', icon: Lock }
  ];

  const faqs = [
    {
      category: 'getting-started',
      q: "How does Kallee work?",
      a: "Kallee uses advanced speech recognition and natural language processing to understand and respond to callers in real-time. When someone calls your business number, our AI agent answers, understands their request, and handles it according to your configured scripts and business rules. It can schedule appointments, answer FAQs, qualify leads, and transfer calls when needed."
    },
    {
      category: 'getting-started',
      q: "How quickly can I set up Kallee?",
      a: "Most businesses are up and running within 30 minutes. Simply sign up, connect your phone number (or get a new one from us), configure your AI agent's personality and scripts, and you're live. We provide industry-specific templates to make setup even faster."
    },
    {
      category: 'getting-started',
      q: "Do I need technical knowledge to use Kallee?",
      a: "Not at all. Our platform is designed for non-technical users. You configure your AI agent through a simple visual interface — no coding required. If you need custom integrations or advanced workflows, our team can help."
    },
    {
      category: 'features',
      q: "Can the AI handle multiple calls simultaneously?",
      a: "Yes! Unlike human receptionists, Kallee can handle unlimited concurrent calls. Every caller gets immediate attention with no hold times, regardless of call volume."
    },
    {
      category: 'features',
      q: "What languages does Kallee support?",
      a: "Kallee supports 30+ languages including English, Spanish, French, German, Mandarin, Japanese, Portuguese, Italian, and many more. The AI can even detect the caller's language and respond appropriately."
    },
    {
      category: 'features',
      q: "Can callers tell they're speaking to an AI?",
      a: "Our AI voices are designed to sound natural and human-like. Many callers don't realize they're speaking with AI. However, we recommend transparency — you can configure a brief disclosure at the start of calls if required by your industry or preferences."
    },
    {
      category: 'features',
      q: "How does appointment scheduling work?",
      a: "Kallee integrates with popular calendar systems like Google Calendar and Outlook. It checks real-time availability, offers open slots to callers, handles bookings, and sends automatic confirmations. It can also manage rescheduling and cancellations."
    },
    {
      category: 'features',
      q: "Can the AI transfer calls to a human?",
      a: "Absolutely. You can configure transfer rules based on keywords, caller intent, or specific requests. When a transfer is needed, the AI seamlessly connects the caller to the right person or department with full context."
    },
    {
      category: 'billing',
      q: "How is usage calculated?",
      a: "Usage is measured in connected call minutes. When a call is answered and connected, each minute (rounded up) counts toward your plan. Unanswered calls, voicemails left before connection, and failed calls don't count against your quota."
    },
    {
      category: 'billing',
      q: "What happens if I exceed my plan's minutes?",
      a: "You'll receive notifications at 80% and 100% usage. If you exceed your limit, overage is billed at $0.10/minute for Starter and $0.08/minute for Pro plans. Enterprise plans have custom arrangements. You can also upgrade your plan at any time."
    },
    {
      category: 'billing',
      q: "Can I cancel my subscription anytime?",
      a: "Yes. Monthly plans can be cancelled at any time and will remain active until the end of your billing period. Annual plans are billed upfront but can also be cancelled, taking effect at the end of the annual term."
    },
    {
      category: 'billing',
      q: "Is there a free trial?",
      a: "Yes! All plans include a 14-day free trial with full access to features. No credit card is required to start. You'll only be charged if you decide to continue after the trial."
    },
    {
      category: 'technical',
      q: "Can I use my existing phone number?",
      a: "Yes. You can port your existing phone number to Kallee or set up call forwarding. We also provide new local and toll-free numbers if you prefer."
    },
    {
      category: 'technical',
      q: "What CRMs does Kallee integrate with?",
      a: "We integrate with popular CRMs including HubSpot, Salesforce, Zoho, and Pipedrive. We also support Zapier for connecting to 3,000+ other apps. Enterprise plans include custom integration support."
    },
    {
      category: 'technical',
      q: "Do you provide an API?",
      a: "Yes. Pro and Enterprise plans include API access for custom integrations, webhooks for real-time events, and detailed documentation. You can programmatically manage agents, retrieve call data, and build custom workflows."
    },
    {
      category: 'technical',
      q: "What's your uptime guarantee?",
      a: "We maintain 99.99% uptime for Enterprise plans and 99.9% for Pro plans. Our infrastructure is distributed across multiple data centers with automatic failover to ensure your calls are always answered."
    },
    {
      category: 'security',
      q: "Is Kallee HIPAA compliant?",
      a: "Yes. We offer HIPAA-compliant configurations for healthcare providers. This includes Business Associate Agreements (BAAs), encrypted call recordings, secure data handling, and compliant access controls."
    },
    {
      category: 'security',
      q: "How is my data protected?",
      a: "All data is encrypted in transit (TLS 1.3) and at rest (AES-256). We're SOC 2 Type II certified, GDPR compliant, and undergo regular security audits. Call recordings and transcripts are stored securely and can be auto-deleted based on your retention policies."
    },
    {
      category: 'security',
      q: "Who has access to my call recordings?",
      a: "Only authorized users in your account can access recordings. We provide role-based access controls so you can manage permissions. Our staff does not access customer call data except when explicitly requested for support purposes."
    },
    {
      category: 'security',
      q: "Where is my data stored?",
      a: "Data is stored in secure AWS data centers. For Enterprise customers, we offer data residency options including US-only, EU-only, or specific regional storage to meet compliance requirements."
    }
  ];

  const filteredFaqs = faqs.filter(faq => {
    const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
    const matchesSearch = searchQuery === '' || 
      faq.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.a.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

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
              <span className="text-xl font-bold text-slate-900">Kallee</span>
            </Link>
            
            <div className="hidden md:flex items-center gap-8">
              <Link to={createPageUrl('Product')} className="text-slate-600 hover:text-slate-900 transition-colors font-medium">Product</Link>
              <Link to={createPageUrl('UseCases')} className="text-slate-600 hover:text-slate-900 transition-colors font-medium">Use Cases</Link>
              <Link to={createPageUrl('Pricing')} className="text-slate-600 hover:text-slate-900 transition-colors font-medium">Pricing</Link>
              <Link to={createPageUrl('FAQ')} className="text-violet-600 font-medium">FAQ</Link>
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
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge className="bg-violet-100 text-violet-700 hover:bg-violet-100 mb-6 py-1.5 px-4 text-sm font-medium">
              Help Center
            </Badge>
            <h1 className="text-5xl font-bold text-slate-900 mb-6">
              Frequently Asked Questions
            </h1>
            <p className="text-xl text-slate-600 mb-10">
              Find answers to common questions about Kallee
            </p>

            {/* Search */}
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                type="text"
                placeholder="Search questions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-14 text-lg border-slate-200 focus:border-violet-500 focus:ring-violet-500"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Category Filters */}
      <section className="pb-12 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  activeCategory === cat.id
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <cat.icon className="w-4 h-4" />
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="pb-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="space-y-4">
            {filteredFaqs.map((faq, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="border border-slate-200 rounded-xl overflow-hidden"
              >
                <button
                  onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                  className="w-full flex items-center justify-between p-6 text-left hover:bg-slate-50 transition-colors"
                >
                  <span className="font-semibold text-slate-900 pr-4">{faq.q}</span>
                  <ChevronDown 
                    className={`w-5 h-5 text-slate-400 flex-shrink-0 transition-transform ${
                      openIndex === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {openIndex === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-6 text-slate-600 leading-relaxed border-t border-slate-100 pt-4">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}

            {filteredFaqs.length === 0 && (
              <div className="text-center py-12">
                <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">No questions found matching your search.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Still Have Questions */}
      <section className="py-24 px-6 bg-slate-50">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Still have questions?
            </h2>
            <p className="text-lg text-slate-600 mb-8">
              Can't find what you're looking for? Our team is here to help.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={createPageUrl('Contact')}>
                <Button size="lg" className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-semibold px-8">
                  Contact Support
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to={createPageUrl('Contact')}>
                <Button size="lg" variant="outline" className="border-2 font-semibold px-8">
                  Schedule a Demo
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
              <span className="text-xl font-bold">Kallee</span>
            </div>
            <p className="text-slate-500 text-sm">© 2025 Kallee. All rights reserved.</p>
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