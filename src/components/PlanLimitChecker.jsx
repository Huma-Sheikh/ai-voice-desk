import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { AlertCircle, ArrowUpRight } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

const PLAN_LIMITS = {
  free: { agents: 0, phone_numbers: 0, sub_accounts: 1 },
  starter: { agents: 1, phone_numbers: 1, sub_accounts: 1 },
  pro: { agents: 5, phone_numbers: 3, sub_accounts: 5 },
  agency: { agents: 999, phone_numbers: 999, sub_accounts: 999 },
  enterprise: { agents: 999, phone_numbers: 999, sub_accounts: 999 }
};

export function usePlanLimits() {
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const plan = user?.subscription_plan || 'free';
  const limits = user?.plan_limits || PLAN_LIMITS[plan] || PLAN_LIMITS.free;
  const isActive = user?.subscription_status === 'active' || plan === 'free';

  return { user, plan, limits, isActive };
}

export function checkLimit(currentCount, limitType, limits) {
  const limit = limits?.[limitType] || 0;
  return currentCount < limit;
}

export function PlanLimitAlert({ limitType, currentCount }) {
  const { plan, limits } = usePlanLimits();
  const limit = limits?.[limitType] || 0;
  const canAdd = currentCount < limit;

  if (canAdd) return null;

  const limitNames = {
    agents: 'AI agents',
    phone_numbers: 'phone numbers',
    sub_accounts: 'sub-accounts'
  };

  return (
    <Alert className="bg-amber-50 border-amber-200 mb-4">
      <AlertCircle className="w-4 h-4 text-amber-600" />
      <AlertDescription className="text-amber-800">
        <strong>Plan limit reached!</strong> Your {plan} plan allows {limit} {limitNames[limitType]}.
        <Link to={createPageUrl('Billing')} className="ml-2 text-amber-700 underline font-medium">
          Upgrade your plan
        </Link>
      </AlertDescription>
    </Alert>
  );
}

export function UpgradePlanModal({ open, onClose, limitType }) {
  const { plan } = usePlanLimits();

  const limitNames = {
    agents: 'AI agents',
    phone_numbers: 'phone numbers',
    sub_accounts: 'sub-accounts'
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Upgrade Required</DialogTitle>
          <DialogDescription>
            You've reached the maximum number of {limitNames[limitType]} for your {plan} plan.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-4">
          <div className="bg-violet-50 border border-violet-200 rounded-lg p-4">
            <h4 className="font-medium text-violet-900 mb-2">Unlock more with an upgrade</h4>
            <ul className="text-sm text-violet-700 space-y-1">
              <li>• <strong>Pro:</strong> Up to 5 agents, 3 numbers, 5 sub-accounts</li>
              <li>• <strong>Agency:</strong> Unlimited everything</li>
            </ul>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Link to={createPageUrl('Billing')} className="flex-1">
              <Button className="w-full bg-gradient-to-r from-violet-600 to-indigo-600">
                <ArrowUpRight className="w-4 h-4 mr-2" />
                Upgrade Now
              </Button>
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}