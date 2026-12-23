'use client';

import { useState } from 'react';
import { PlanUpgradeModal } from '@/components/shared/plan-upgrade-modal';
import { useGetSubscription } from '@/features/subscription/get-subscription/use-get-subscription';
import type { TenantSubscription } from '@/features/subscription/subscription.interface';
import { useRBAC } from '@/hooks/use-rbac';
import { cn } from '@/lib/utils';

const TONES: Record<TenantSubscription['status'], string> = {
  TRIALING: 'bg-primary/10 text-primary border-primary/20',
  ACTIVE: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
  GRACE_PERIOD: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
  LOCKED: 'bg-destructive/15 text-destructive border-destructive/30',
  SUSPENDED: 'bg-destructive/15 text-destructive border-destructive/30',
  CANCELED: 'bg-destructive/15 text-destructive border-destructive/30',
};

function describePlan({ status, daysRemaining, planName }: TenantSubscription): string {
  switch (status) {
    case 'TRIALING':
      return `Trial: ${daysRemaining} ${daysRemaining === 1 ? 'day' : 'days'} left`;
    case 'GRACE_PERIOD':
      return 'Payment due';
    case 'LOCKED':
    case 'CANCELED':
      return 'Plan ended';
    case 'SUSPENDED':
      return 'Account paused';
    default:
      return planName;
  }
}

/** The lab's plan. Only the owner manages it, so only the owner sees it here. */
export function PlanBadge() {
  const { hasRole } = useRBAC();
  const { data: subscription } = useGetSubscription();
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!subscription || !hasRole('OWNER')) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsModalOpen(true)}
        title="See plans"
        className={cn('px-2.5 py-1 rounded-full border text-[11px] font-semibold whitespace-nowrap', TONES[subscription.status])}
      >
        {describePlan(subscription)}
      </button>
      <PlanUpgradeModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
