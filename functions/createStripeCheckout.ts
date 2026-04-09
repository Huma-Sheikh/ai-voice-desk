import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@14.5.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

const PRICE_IDS = {
  starter_monthly: 'price_starter_monthly',
  starter_yearly: 'price_starter_yearly',
  pro_monthly: 'price_pro_monthly',
  pro_yearly: 'price_pro_yearly',
  agency_monthly: 'price_agency_monthly',
  agency_yearly: 'price_agency_yearly'
};

const PLAN_LIMITS = {
  starter: { agents: 1, phone_numbers: 1, sub_accounts: 1 },
  pro: { agents: 5, phone_numbers: 3, sub_accounts: 5 },
  agency: { agents: 999, phone_numbers: 999, sub_accounts: 999 }
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { planId, billingCycle } = await req.json();

    if (!planId || !billingCycle) {
      return Response.json({ error: 'planId and billingCycle required' }, { status: 400 });
    }

    const priceKey = `${planId}_${billingCycle}`;
    
    // Create or get Stripe customer
    let customerId;
    const existingCustomers = await stripe.customers.list({ email: user.email, limit: 1 });
    
    if (existingCustomers.data.length > 0) {
      customerId = existingCustomers.data[0].id;
    } else {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.full_name,
        metadata: { user_id: user.id }
      });
      customerId = customer.id;
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: `Kallee ${planId.charAt(0).toUpperCase() + planId.slice(1)} Plan`,
            description: `${billingCycle === 'yearly' ? 'Annual' : 'Monthly'} subscription`
          },
          unit_amount: planId === 'starter' ? (billingCycle === 'yearly' ? 4900 : 4900) 
                     : planId === 'pro' ? (billingCycle === 'yearly' ? 9900 : 9900)
                     : (billingCycle === 'yearly' ? 24900 : 24900),
          recurring: {
            interval: billingCycle === 'yearly' ? 'year' : 'month'
          }
        },
        quantity: 1
      }],
      success_url: `${req.headers.get('origin')}/Billing?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.get('origin')}/Billing?canceled=true`,
      metadata: {
        user_id: user.id,
        plan_id: planId,
        billing_cycle: billingCycle
      }
    });

    return Response.json({ url: session.url, sessionId: session.id });
  } catch (error) {
    console.error('Stripe checkout error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});