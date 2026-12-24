'use client';

import { Button } from '@/components/ui/button';
import { describeFailure } from '@/config/api-error';
import { useCancelDowngrade } from '@/features/subscription/cancel-downgrade/use-cancel-downgrade';
import type { TenantSubscription } from '@/features/subscription/subscription.interface';
import { formatDate } from '@/lib/formatters';

interface ScheduledPlanChangeProps {
  subscription: TenantSubscription;
}

/** Says that the lab moves to a smaller plan at the end of the paid period, and lets the owner stop it. */
export function ScheduledPlanChange({ subscription }: ScheduledPlanChangeProps) {
  const cancelDowngrade = useCancelDowngrade();
  if (!subscription.scheduledPlanName) return null;

  return (
    <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-sm text-foreground space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>
          You move to <strong>{subscription.scheduledPlanName}</strong> on{' '}
          <strong>{formatDate(subscription.scheduledAt ?? subscription.currentPeriodEnd)}</strong>. Until then you keep{' '}
          {subscription.planName}.
        </p>
        <Button type="button" size="sm" variant="outline" onClick={() => cancelDowngrade.mutate()} disabled={cancelDowngrade.isPending}>
          {cancelDowngrade.isPending ? 'Saving…' : `Stay on ${subscription.planName}`}
        </Button>
      </div>
      {cancelDowngrade.error && (
        <p role="alert" className="text-destructive">
          {describeFailure('This was not changed', cancelDowngrade.error)}
        </p>
      )}
    </div>
  );
}
