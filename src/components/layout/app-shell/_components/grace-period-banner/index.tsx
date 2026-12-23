'use client';

import { useState } from 'react';
import { AlertTriangle, Lock } from 'lucide-react';
import { PlanUpgradeModal } from '@/components/shared/plan-upgrade-modal';
import { Button } from '@/components/ui/button';
import { useGetSubscription } from '@/features/subscription/get-subscription/use-get-subscription';
import { isIntakeStopped } from '@/features/subscription/subscription.interface';
import { useRBAC } from '@/hooks/use-rbac';
import { formatDateTime } from '@/lib/formatters';
import { cn } from '@/lib/utils';

/** Shown to everyone when the plan needs paying, because registering samples stops for the whole lab. */
export function GracePeriodBanner() {
  const { hasRole } = useRBAC();
  const { data: subscription } = useGetSubscription();
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!subscription || (subscription.status !== 'GRACE_PERIOD' && !isIntakeStopped(subscription.status))) return null;

  const isLocked = isIntakeStopped(subscription.status);
  const isSuspended = subscription.status === 'SUSPENDED';
  const deadline = subscription.gracePeriodEnd ? ` until ${formatDateTime(subscription.gracePeriodEnd)}` : ' for a short time';
  const isOwner = hasRole('OWNER');
  const Icon = isLocked ? Lock : AlertTriangle;

  return (
    <div
      role="status"
      className={cn(
        'w-full px-4 py-2.5 border-b text-xs flex flex-wrap items-center justify-between gap-2 print:hidden',
        isLocked
          ? 'bg-destructive/10 border-destructive/30 text-destructive'
          : 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200',
      )}
    >
      <p className="flex items-center gap-2">
        <Icon className="w-4 h-4 shrink-0" />
        <span>
          <strong>{isSuspended ? 'This account is paused.' : isLocked ? 'The plan has ended.' : 'The plan needs to be renewed.'}</strong>{' '}
          {isLocked
            ? 'New samples cannot be registered. Existing reports can still be opened and printed.'
            : `Everything keeps working${deadline}. After that, new samples cannot be registered.`}
          {isSuspended && isOwner && ' Contact support to open it again.'}
          {!isOwner && ' Please tell the lab owner.'}
        </span>
      </p>
      {isOwner && !isSuspended && (
        <>
          <Button size="sm" variant={isLocked ? 'default' : 'outline'} onClick={() => setIsModalOpen(true)} className="h-7 text-xs">
            Renew plan
          </Button>
          <PlanUpgradeModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </>
      )}
    </div>
  );
}
