import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { 
  Check, X, ArrowRight, Headphones, Shield, Phone,
  Users, Bot, Calendar, BarChart3, Zap, HelpCircle, MessageSquare
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';

export default function Pricing() {
  const [isAnnual, setIsAnnual] = useState(true);

  const plans = [
    {
      name: "Starter",
      description: "For small businesses getting started",
      monthlyPrice: 59,
      annualPrice: 49,
      highlighted: false,
      features: [
        { text: "1 AI agent", included: true },
        { text: "1 phone number", included: true },
        { text: "1 sub-account", included: true },
        { text: "Basic analytics", included: true },
        { text: "Google Calendar sync", included: true },
        { text: "Email notifications", included: true },
        { text: "Standard voice options", included: true },
        { text: "Email support", included: true },
        { text: "Multiple agents", included: false },
        { text: "CRM integrations", included: false },
        { text: "API access", included: false },
        { text: "Priority support", included: false }
      ],
      cta: "Start Free Trial"
    },
    {
      name: "Pro",
      description: "For growing businesses",
      monthlyPrice: 119,
      annualPrice: 99,
      highlighted: true,
      badge: "Most Popular",
      features: [
        { text: "5 AI agents", included: true },
        { text: "5 phone numbers", included: true },
        { text: "5 sub-accounts", included: true },
        { text: "Advanced analytics", included: true },
        { text: "All calendar integrations", included: true },
        { text: "SMS & email notifications", included: true },
        { text: "Premium voice library", included: true },
        { text: "Priority email support", included: true },
        { text: "Custom scripts", included: true },
        { text: "CRM integrations", included: true },
        { text: "API access", included: true },
        { text: "Priority support", included: false }
      ],
      cta: "Start Free Trial"
    },
    {
      name: "Agency",
      description: "For agencies and large teams",
      monthlyPrice: 299,
      annualPrice: 249,
      highlighted: false,
      features: [
        { text: "Unlimited AI agents", included: true },
        { text: "Unlimited phone numbers", included: true },
        { text: "Unlimited sub-accounts", included: true },
        { text: "Advanced analytics", included: true },
        { text: "All integrations", included: true },
        { text: "Custom notification rules", included: true },
        { text: "Full voice library access", included: true },
        { text: "Priority support", included: true },
        { text: "Custom scripts", included: true },
        { text: "CRM integrations", included: true },
        { text: "Full API access", included: true },
        { text: "Priority support", included: true }
      ],
      cta: "Start Free Trial"
    },
    {
      name: "Enterprise",
      description: "Custom solutions for your business",
      monthlyPrice: null,
      annualPrice: null,
      highlighted: false,
      features: [
        { text: "Custom AI agent setup", included: true },
        { text: "White-glove onboarding", included: true },
        { text: "Dedicated account manager", included: true },
        { text: "Custom analytics & reports", included: true },
        { text: "Full platform flexibility", included: true },
        { text: "Custom integrations", included: true },
        { text: "Custom voice cloning", included: true },
        { text: "24/7 dedicated support", included: true },
        { text: "SLA guarantees", included: true },
        { text: "Training & documentation", included: true },
        { text: "Custom development", included: true },
        { text: "On-premise options", included: true }
      ],
      cta: "Contact Sales"
    }
  ];

  const faqs = [
    {
      q: "Do I need my own API keys?",
      a: "Yes, you bring your own API keys for Twilio, ElevenLabs, OpenAI, etc. This gives you full control over costs and usage. We help you set everything up."
    },
    {
      q: "Can I change plans later?",
      a: "Yes, you can upgrade or downgrade at any time. Changes take effect at the start of your next billing cycle."
    },
    {
      q: "What's included in the Enterprise plan?",
      a: "Enterprise includes custom setup, dedicated support, white-glove onboarding, and full flexibility to adapt the platform to your needs."
    },
    {
      q: "Is there a long-term contract?",
      a: "No contracts required. Monthly plans can be cancelled anytime. Annual plans are billed yearly with a 20% discount."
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
              <Link to={createPageUrl('Pricing')} className="text-violet-600 font-medium">Pricing</Link>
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
              Simple, Transparent Pricing
            </Badge>
            <h1 className="text-5xl font-bold text-slate-900 mb-6">
              Choose the plan that fits your business
            </h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-10">
              Bring your own API keys. All plans include a 14-day free trial. No credit card required.
            </p>

            {/* Billing Toggle */}
            <div className="flex items-center justify-center gap-4 mb-16">
              <span className={`font-medium ${!isAnnual ? 'text-slate-900' : 'text-slate-500'}`}>Monthly</span>
              <Switch
                checked={isAnnual}
                onCheckedChange={setIsAnnual}
                className="data-[state=checked]:bg-violet-600"
              />
              <span className={`font-medium ${isAnnual ? 'text-slate-900' : 'text-slate-500'}`}>
                Annual
                <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 ml-2">
                  Save 20%
                </Badge>
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="pb-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-6">
            {plans.map((plan, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`relative rounded-3xl p-6 ${
                  plan.highlighted 
                    ? 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-xl scale-105' 
                    : 'bg-white border border-slate-200 shadow-sm'
                }`}
              >
                {plan.badge && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-400 text-amber-900 hover:bg-amber-400">
                    {plan.badge}
                  </Badge>
                )}
                
                <div className="mb-6">
                  <h3 className={`text-xl font-bold mb-2 ${plan.highlighted ? 'text-white' : 'text-slate-900'}`}>
                    {plan.name}
                  </h3>
                  <p className={`text-sm ${plan.highlighted ? 'text-violet-200' : 'text-slate-600'}`}>
                    {plan.description}
                  </p>
                </div>

                <div className="mb-6">
                  {plan.monthlyPrice ? (
                    <>
                      <div className="flex items-baseline gap-1">
                        <span className={`text-4xl font-bold ${plan.highlighted ? 'text-white' : 'text-slate-900'}`}>
                          ${isAnnual ? plan.annualPrice : plan.monthlyPrice}
                        </span>
                        <span className={plan.highlighted ? 'text-violet-200' : 'text-slate-500'}>/month</span>
                      </div>
                      {isAnnual && (
                        <p className={`text-sm mt-1 ${plan.highlighted ? 'text-violet-200' : 'text-slate-500'}`}>
                          Billed annually (${plan.annualPrice * 12}/year)
                        </p>
                      )}
                    </>
                  ) : (
                    <div className={`text-3xl font-bold ${plan.highlighted ? 'text-white' : 'text-slate-900'}`}>
                      Custom
                    </div>
                  )}
                </div>

                <Link to={plan.monthlyPrice ? createPageUrl('Dashboard') : createPageUrl('Contact')}>
                  <Button 
                    className={`w-full h-12 font-semibold ${
                      plan.highlighted 
                        ? 'bg-white text-violet-600 hover:bg-violet-50' 
                        : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700'
                    }`}
                  >
                    {plan.cta === 'Contact Sales' && <MessageSquare className="w-4 h-4 mr-2" />}
                    {plan.cta}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>

                <div className="mt-6 pt-6 border-t border-slate-200/20">
                  <p className={`text-sm font-semibold mb-4 ${plan.highlighted ? 'text-white' : 'text-slate-900'}`}>
                    What's included:
                  </p>
                  <ul className="space-y-2">
                    {plan.features.slice(0, 8).map((feature, i) => (
                      <li key={i} className="flex items-center gap-2">
                        {feature.included ? (
                          <Check className={`w-4 h-4 flex-shrink-0 ${plan.highlighted ? 'text-emerald-300' : 'text-emerald-500'}`} />
                        ) : (
                          <X className={`w-4 h-4 flex-shrink-0 ${plan.highlighted ? 'text-violet-300' : 'text-slate-300'}`} />
                        )}
                        <span className={`text-sm ${
                          feature.included 
                            ? (plan.highlighted ? 'text-white' : 'text-slate-700')
                            : (plan.highlighted ? 'text-violet-300' : 'text-slate-400')
                        }`}>
                          {feature.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Compare Features */}
      <section className="py-24 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Detailed comparison
            </h2>
            <p className="text-lg text-slate-600">
              Find the perfect plan for your needs
            </p>
          </motion.div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="text-left py-4 px-6 font-semibold text-slate-900">Feature</th>
                    <th className="text-center py-4 px-6 font-semibold text-slate-900">Starter</th>
                    <th className="text-center py-4 px-6 font-semibold text-violet-600 bg-violet-50">Pro</th>
                    <th className="text-center py-4 px-6 font-semibold text-slate-900">Agency</th>
                    <th className="text-center py-4 px-6 font-semibold text-slate-900">Enterprise</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { feature: "AI agents", starter: "1", pro: "5", agency: "Unlimited", enterprise: "Custom" },
                    { feature: "Phone numbers", starter: "1", pro: "5", agency: "Unlimited", enterprise: "Custom" },
                    { feature: "Sub-accounts", starter: "1", pro: "5", agency: "Unlimited", enterprise: "Custom" },
                    { feature: "Voice options", starter: "Standard", pro: "Premium", agency: "Full library", enterprise: "Custom cloning" },
                    { feature: "Languages", starter: "5", pro: "15+", agency: "30+", enterprise: "All" },
                    { feature: "Call recording", starter: true, pro: true, agency: true, enterprise: true },
                    { feature: "Call transcripts", starter: true, pro: true, agency: true, enterprise: true },
                    { feature: "Calendar sync", starter: "Google only", pro: "All calendars", agency: "All calendars", enterprise: "Custom" },
                    { feature: "CRM integration", starter: false, pro: true, agency: true, enterprise: true },
                    { feature: "API access", starter: false, pro: "Limited", agency: "Full access", enterprise: "Full access" },
                    { feature: "Custom scripts", starter: false, pro: true, agency: true, enterprise: true },
                    { feature: "Analytics", starter: "Basic", pro: "Advanced", agency: "Advanced", enterprise: "Custom" },
                    { feature: "Support", starter: "Email", pro: "Priority", agency: "Priority", enterprise: "24/7 dedicated" },
                  ].map((row, idx) => (
                    <tr key={idx} className="border-b border-slate-100 last:border-0">
                      <td className="py-4 px-6 text-slate-700 font-medium">{row.feature}</td>
                      <td className="py-4 px-6 text-center">
                        {typeof row.starter === 'boolean' ? (
                          row.starter ? <Check className="w-5 h-5 text-emerald-500 mx-auto" /> : <X className="w-5 h-5 text-slate-300 mx-auto" />
                        ) : (
                          <span className="text-slate-600">{row.starter}</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-center bg-violet-50/50">
                        {typeof row.pro === 'boolean' ? (
                          row.pro ? <Check className="w-5 h-5 text-emerald-500 mx-auto" /> : <X className="w-5 h-5 text-slate-300 mx-auto" />
                        ) : (
                          <span className="text-violet-600 font-medium">{row.pro}</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-center">
                        {typeof row.agency === 'boolean' ? (
                          row.agency ? <Check className="w-5 h-5 text-emerald-500 mx-auto" /> : <X className="w-5 h-5 text-slate-300 mx-auto" />
                        ) : (
                          <span className="text-slate-600">{row.agency}</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-center">
                        {typeof row.enterprise === 'boolean' ? (
                          row.enterprise ? <Check className="w-5 h-5 text-emerald-500 mx-auto" /> : <X className="w-5 h-5 text-slate-300 mx-auto" />
                        ) : (
                          <span className="text-slate-600">{row.enterprise}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Pricing FAQs
            </h2>
          </motion.div>

          <div className="space-y-6">
            {faqs.map((faq, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-slate-50 rounded-xl p-6"
              >
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{faq.q}</h3>
                <p className="text-slate-600">{faq.a}</p>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link to={createPageUrl('FAQ')}>
              <Button variant="outline" className="font-semibold">
                View All FAQs
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 bg-gradient-to-r from-violet-600 to-indigo-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Start your free trial today
          </h2>
          <p className="text-xl text-violet-200 mb-10">
            14 days free. No credit card required. Cancel anytime.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to={createPageUrl('Dashboard')}>
              <Button size="lg" className="bg-white text-violet-600 hover:bg-violet-50 font-semibold px-10 h-14 text-lg">
                Get Started Free
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to={createPageUrl('Contact')}>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 font-semibold px-10 h-14 text-lg">
                <MessageSquare className="w-5 h-5 mr-2" />
                Contact Sales
              </Button>
            </Link>
          </div>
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