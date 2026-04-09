import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { 
  CreditCard, Download, Plus, Check, X, Clock, AlertCircle,
  ChevronRight, FileText, ArrowUpRight, Sparkles, Zap, MessageSquare, Loader2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import DashboardLayout from '@/components/dashboard/DashboardLayout';

export default function Billing() {
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(null);
  const [billingCycle, setBillingCycle] = useState('monthly');

  const { data: user, refetch } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  // Check for success/cancel from Stripe
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('success') === 'true') {
      toast.success('Payment successful! Your plan is now active.');
      refetch();
    } else if (params.get('canceled') === 'true') {
      toast.info('Payment canceled.');
    }
  }, [location]);

  const userPlan = user?.subscription_plan || 'free';
  const subscriptionStatus = user?.subscription_status || 'inactive';

  const currentPlan = {
    name: userPlan.charAt(0).toUpperCase() + userPlan.slice(1),
    price: userPlan === 'starter' ? 49 : userPlan === 'pro' ? 99 : userPlan === 'agency' ? 249 : 0,
    period: user?.billing_cycle === 'yearly' ? 'year' : 'month',
    renewalDate: user?.subscription_start ? new Date(new Date(user.subscription_start).setMonth(new Date(user.subscription_start).getMonth() + 1)).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'N/A',
    features: userPlan === 'starter' ? ['1 AI agent', '1 phone number', '1 sub-account', 'Basic analytics']
            : userPlan === 'pro' ? ['5 AI agents', '3 phone numbers', '5 sub-accounts', 'Advanced analytics']
            : userPlan === 'agency' ? ['Unlimited AI agents', 'Unlimited phone numbers', 'Unlimited sub-accounts', 'Advanced analytics', 'Priority support']
            : ['Free trial features']
  };

  const handleSubscribe = async (planId) => {
    if (planId === 'enterprise') {
      window.location.href = createPageUrl('Contact');
      return;
    }

    setIsLoading(planId);
    try {
      const res = await base44.functions.invoke('createStripeCheckout', {
        planId,
        billingCycle
      });

      if (res.data.url) {
        window.location.href = res.data.url;
      } else {
        toast.error(res.data.error || 'Failed to create checkout');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(error.message || 'Failed to start checkout');
    } finally {
      setIsLoading(null);
    }
  };

  const handleManageSubscription = async () => {
    setIsLoading('manage');
    try {
      const res = await base44.functions.invoke('getStripePortal');
      if (res.data.url) {
        window.location.href = res.data.url;
      } else {
        toast.error(res.data.error || 'Failed to open billing portal');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to open billing portal');
    } finally {
      setIsLoading(null);
    }
  };

  const invoices = [
    { id: 'INV-2025-001', date: 'Jan 15, 2025', amount: '$99.00', status: 'paid' },
    { id: 'INV-2024-012', date: 'Dec 15, 2024', amount: '$99.00', status: 'paid' },
    { id: 'INV-2024-011', date: 'Nov 15, 2024', amount: '$99.00', status: 'paid' },
  ];

  const plans = [
    {
      id: 'starter',
      name: 'Starter',
      price: 49,
      description: 'For small businesses',
      features: ['1 AI agent', '1 phone number', '1 sub-account', 'Basic analytics'],
      current: userPlan === 'starter'
    },
    {
      id: 'pro',
      name: 'Pro',
      price: 99,
      description: 'For growing businesses',
      features: ['5 AI agents', '3 phone numbers', '5 sub-accounts', 'Advanced analytics'],
      current: userPlan === 'pro',
      popular: true
    },
    {
      id: 'agency',
      name: 'Agency',
      price: 249,
      description: 'For agencies & teams',
      features: ['Unlimited AI agents', 'Unlimited phone numbers', 'Unlimited sub-accounts', 'Advanced analytics', 'Priority support'],
      current: userPlan === 'agency'
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: null,
      description: 'Custom solutions',
      features: ['Custom setup & configuration', 'Dedicated account manager', 'Full flexibility', 'White-glove onboarding'],
      current: userPlan === 'enterprise'
    }
  ];

  return (
    <DashboardLayout currentPage="Billing">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Billing</h1>
            <p className="text-slate-600">Manage your subscription and payment methods</p>
          </div>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Download All Invoices
          </Button>
        </div>

        {/* Current Plan */}
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    Current Plan
                    <Badge className="bg-violet-100 text-violet-700">
                      <Sparkles className="w-3 h-3 mr-1" />
                      {currentPlan.name}
                    </Badge>
                  </CardTitle>
                  <CardDescription>Your subscription renews on {currentPlan.renewalDate}</CardDescription>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-slate-900">${currentPlan.price}</p>
                  <p className="text-slate-500">per {currentPlan.period}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Features */}
              <div className="grid grid-cols-2 gap-3">
                {currentPlan.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm text-slate-600">
                    <Check className="w-4 h-4 text-emerald-500" />
                    {feature}
                  </div>
                ))}
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> Connect your own API keys (Twilio, ElevenLabs, etc.) in Integrations to use your own minutes.
                </p>
              </div>

              <div className="flex gap-3">
                {subscriptionStatus === 'active' && (
                  <Button 
                    variant="outline" 
                    onClick={handleManageSubscription}
                    disabled={isLoading === 'manage'}
                  >
                    {isLoading === 'manage' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                    Manage Subscription
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle>Payment Method</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg">
                <div className="w-12 h-8 bg-gradient-to-r from-blue-600 to-blue-800 rounded flex items-center justify-center text-white text-xs font-bold">
                  VISA
                </div>
                <div>
                  <p className="font-medium text-slate-900">•••• •••• •••• 4242</p>
                  <p className="text-sm text-slate-500">Expires 12/26</p>
                </div>
              </div>
              <Button variant="outline" className="w-full">
                <CreditCard className="w-4 h-4 mr-2" />
                Update Payment Method
              </Button>
              <Button variant="ghost" className="w-full text-slate-600">
                <Plus className="w-4 h-4 mr-2" />
                Add Backup Card
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Plans Comparison */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Available Plans</CardTitle>
                <CardDescription>Compare plans and upgrade when you're ready</CardDescription>
              </div>
              <div className="flex items-center gap-2 bg-slate-100 rounded-lg p-1">
                <button
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                    billingCycle === 'monthly' ? 'bg-white shadow text-slate-900' : 'text-slate-600'
                  }`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setBillingCycle('yearly')}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                    billingCycle === 'yearly' ? 'bg-white shadow text-slate-900' : 'text-slate-600'
                  }`}
                >
                  Yearly <Badge className="ml-1 bg-emerald-100 text-emerald-700 text-xs">Save 20%</Badge>
                </button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-6">
              {plans.map((plan) => (
                <div 
                  key={plan.name}
                  className={`relative rounded-2xl p-6 ${
                    plan.current 
                      ? 'bg-violet-50 border-2 border-violet-500' 
                      : 'bg-slate-50 border border-slate-200'
                  }`}
                >
                  {plan.popular && (
                    <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-violet-600 text-white">
                      Current Plan
                    </Badge>
                  )}
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
                    <p className="text-slate-500 text-sm">{plan.description}</p>
                    <div className="mt-4">
                      {plan.price ? (
                        <>
                          <span className="text-4xl font-bold text-slate-900">
                            ${billingCycle === 'yearly' ? Math.round(plan.price * 0.8) : plan.price}
                          </span>
                          <span className="text-slate-500">/{billingCycle === 'yearly' ? 'month' : 'month'}</span>
                          {billingCycle === 'yearly' && (
                            <p className="text-xs text-emerald-600 mt-1">Billed annually</p>
                          )}
                        </>
                      ) : (
                        <span className="text-2xl font-bold text-slate-900">Custom</span>
                      )}
                    </div>
                  </div>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-slate-600">
                        <Check className="w-4 h-4 text-emerald-500" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  {plan.current ? (
                    <Button disabled className="w-full">Current Plan</Button>
                  ) : plan.price ? (
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => handleSubscribe(plan.id)}
                      disabled={isLoading === plan.id}
                    >
                      {isLoading === plan.id ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : null}
                      {plan.price < currentPlan.price ? 'Downgrade' : 'Subscribe'}
                    </Button>
                  ) : (
                    <Link to={createPageUrl('Contact')}>
                      <Button variant="outline" className="w-full">
                        <MessageSquare className="w-4 h-4 mr-2" />
                        Contact Sales
                      </Button>
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Billing History */}
        <Card>
          <CardHeader>
            <CardTitle>Billing History</CardTitle>
            <CardDescription>View and download past invoices</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {invoices.map((invoice) => (
                <div 
                  key={invoice.id}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-slate-400" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{invoice.id}</p>
                      <p className="text-sm text-slate-500">{invoice.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="font-semibold text-slate-900">{invoice.amount}</p>
                    <Badge className="bg-emerald-100 text-emerald-700">
                      <Check className="w-3 h-3 mr-1" />
                      Paid
                    </Badge>
                    <Button variant="ghost" size="icon">
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}