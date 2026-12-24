'use client';

import { useState } from 'react';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PlanUpgradeModal } from '@/components/shared/plan-upgrade-modal';
import { useGetSubscription } from '@/features/subscription/get-subscription/use-get-subscription';
import type { TenantSubscription } from '@/features/subscription/subscription.interface';
import { useRBAC } from '@/hooks/use-rbac';

const STATUSES: Record<TenantSubscription['status'], { tone: BadgeProps['variant']; describe: (subscription: TenantSubscription) => string }> = {
  TRIALING: { tone: 'default', describe: ({ daysRemaining }) => `Trial: ${daysRemaining} ${daysRemaining === 1 ? 'day' : 'days'} left` },
  ACTIVE: { tone: 'success', describe: ({ planName }) => planName },
  GRACE_PERIOD: { tone: 'warning', describe: () => 'Payment due' },
  LOCKED: { tone: 'destructive', describe: () => 'Plan ended' },
  CANCELED: { tone: 'destructive', describe: () => 'Plan ended' },
  SUSPENDED: { tone: 'destructive', describe: () => 'Account paused' },
};

/** The lab's plan. Only the owner manages it, so only the owner sees it here. */
export function PlanBadge() {
  const { hasRole } = useRBAC();
  const { data: subscription } = useGetSubscription();
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!subscription || !hasRole('OWNER')) return null;
  const { tone, describe } = STATUSES[subscription.status];

  return (
    <div className="flex items-center justify-between gap-3">
      <Badge variant={tone}>{describe(subscription)}</Badge>
      <Button type="button" variant="link" size="sm" aria-haspopup="dialog" onClick={() => setIsModalOpen(true)}>
        See plans
      </Button>
      <PlanUpgradeModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
