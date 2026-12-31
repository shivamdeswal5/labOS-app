import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { SubscriptionStatus, TenantSubscription } from '@/features/subscription/subscription.interface';
import { formatDate } from '@/lib/formatters';
import { toPlanFeatures } from '@/lib/plan-features';

/** The large words, and what they mean for the lab. */
const STATUSES: Record<SubscriptionStatus, { describe: (subscription: TenantSubscription) => string; meaning: string }> = {
  TRIALING: { describe: () => 'left to try Pathiq', meaning: 'After that you can still open and print every old report. New samples need a plan.' },
  ACTIVE: { describe: ({ planName }) => `left on ${planName}`, meaning: 'Your plan is paid.' },
  GRACE_PERIOD: { describe: () => 'left to pay', meaning: 'After that no new samples can be registered until you pay.' },
  LOCKED: { describe: () => 'left: your plan has ended', meaning: 'You can still open and print every old report. New samples need a plan.' },
  SUSPENDED: { describe: () => 'left: paused by Pathiq support', meaning: 'Write to support to start again.' },
  CANCELED: { describe: () => 'left: your plan is cancelled', meaning: 'You can still open and print every old report. New samples need a plan.' },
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
  const { describe, meaning } = STATUSES[subscription.status];
  const { daysRemaining, planName, effectiveEntitlements } = subscription;

  return (
    <section className="space-y-5">
      <p className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
        <span className="text-[56px] leading-none font-medium tracking-[-0.045em] sm:text-[72px]">{daysRemaining}</span>
        <span className="text-xl font-medium tracking-tight sm:text-2xl">
          {daysRemaining === 1 ? 'day' : 'days'} {describe(subscription)}
        </span>
      </p>
      <p>
        {meaning} <span className="text-muted-foreground">Until {formatDate(endDateOf(subscription))}.</span>
      </p>
      <div>
        <h2 className="mb-2 font-semibold">{planName} includes</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {toPlanFeatures(effectiveEntitlements).map((feature) => (
            <li key={feature} className="flex items-center gap-2">
              <Check className="size-4 shrink-0 text-primary" />
              {feature}
            </li>
          ))}
        </ul>
      </div>
      <Button type="button" onClick={onChangePlan}>
        See plans and prices
      </Button>
    </section>
  );
}
