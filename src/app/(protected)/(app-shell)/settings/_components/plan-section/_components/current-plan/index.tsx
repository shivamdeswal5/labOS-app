import { Check } from 'lucide-react';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { SubscriptionStatus, TenantSubscription } from '@/features/subscription/subscription.interface';
import { formatDate } from '@/lib/formatters';
import { toPlanFeatures } from '@/lib/plan-features';

const STATUSES: Record<SubscriptionStatus, { label: string; variant: BadgeProps['variant']; endLabel: string }> = {
  TRIALING: { label: 'Free trial', variant: 'warning', endLabel: 'Trial ends' },
  ACTIVE: { label: 'Active', variant: 'success', endLabel: 'Paid until' },
  GRACE_PERIOD: { label: 'Payment due', variant: 'destructive', endLabel: 'New samples stop' },
  LOCKED: { label: 'Locked', variant: 'destructive', endLabel: 'Ended' },
  SUSPENDED: { label: 'Paused by support', variant: 'destructive', endLabel: 'Paid until' },
  CANCELED: { label: 'Cancelled', variant: 'destructive', endLabel: 'Ended' },
};

/** The date that matters now: end of the trial, of the paid period, or of the extra days to pay. */
function endDateOf({ status, trialEnd, currentPeriodEnd, gracePeriodEnd }: TenantSubscription): string {
  if (status === 'GRACE_PERIOD' && gracePeriodEnd) return gracePeriodEnd;
  return status === 'TRIALING' ? trialEnd : (currentPeriodEnd ?? trialEnd);
}

interface CurrentPlanProps {
  subscription: TenantSubscription;
  onChangePlan: () => void;
}

export function CurrentPlan({ subscription, onChangePlan }: CurrentPlanProps) {
  const { label, variant, endLabel } = STATUSES[subscription.status];

  return (
    <section className="p-5 space-y-4 bg-card rounded-xl border border-border">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
          {subscription.planName}
          <Badge variant={variant}>{label}</Badge>
        </h2>
        <Button type="button" size="sm" onClick={onChangePlan}>
          See plans
        </Button>
      </div>
      <dl className="flex flex-wrap gap-x-10 gap-y-3 text-sm">
        <div>
          <dt className="text-sm text-muted-foreground">{endLabel}</dt>
          <dd className="font-semibold">{formatDate(endDateOf(subscription))}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Days left</dt>
          <dd className="font-semibold tabular-nums">{subscription.daysRemaining}</dd>
        </div>
        {subscription.status !== 'TRIALING' && (
          <div>
            <dt className="text-sm text-muted-foreground">You pay</dt>
            <dd className="font-semibold">{subscription.billingCycle === 'YEARLY' ? 'Every year' : 'Every month'}</dd>
          </div>
        )}
      </dl>
      <ul className="grid sm:grid-cols-2 gap-2 pt-4 border-t border-border text-sm">
        {toPlanFeatures(subscription.effectiveEntitlements).map((feature) => (
          <li key={feature} className="flex items-center gap-2">
            <Check className="w-4 h-4 text-primary shrink-0" />
            {feature}
          </li>
        ))}
      </ul>
    </section>
  );
}
