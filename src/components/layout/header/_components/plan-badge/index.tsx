'use client';

import { useState } from 'react';
import { PlanUpgradeModal } from '@/components/shared/plan-upgrade-modal';
import { useGetSubscription } from '@/features/subscription/get-subscription/use-get-subscription';
import type { TenantSubscription } from '@/features/subscription/subscription.interface';
import { useRBAC } from '@/hooks/use-rbac';
import { cn } from '@/lib/utils';

const ENDED = 'bg-destructive/15 text-destructive border-destructive/30';

const STATUSES: Record<TenantSubscription['status'], { className: string; describe: (subscription: TenantSubscription) => string }> = {
  TRIALING: {
    className: 'bg-primary/10 text-primary border-primary/20',
    describe: ({ daysRemaining }) => `Trial: ${daysRemaining} ${daysRemaining === 1 ? 'day' : 'days'} left`,
  },
  ACTIVE: {
    className: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
    describe: ({ planName }) => planName,
  },
  GRACE_PERIOD: {
    className: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
    describe: () => 'Payment due',
  },
  LOCKED: { className: ENDED, describe: () => 'Plan ended' },
  CANCELED: { className: ENDED, describe: () => 'Plan ended' },
  SUSPENDED: { className: ENDED, describe: () => 'Account paused' },
};

/** The lab's plan. Only the owner manages it, so only the owner sees it here. */
export function PlanBadge() {
  const { hasRole } = useRBAC();
  const { data: subscription } = useGetSubscription();
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!subscription || !hasRole('OWNER')) return null;
  const status = STATUSES[subscription.status];

  return (
    <>
      <button
        type="button"
        onClick={() => setIsModalOpen(true)}
        title="See plans"
        className={cn('px-2.5 py-1 rounded-full border text-[11px] font-semibold whitespace-nowrap', status.className)}
      >
        {status.describe(subscription)}
      </button>
      <PlanUpgradeModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
