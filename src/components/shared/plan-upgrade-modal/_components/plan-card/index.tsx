import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { BillingCycle, PlatformPlan } from '@/features/subscription/subscription.interface';
import { formatCurrency } from '@/lib/formatters';
import { toPlanFeatures } from '@/lib/plan-features';
import { cn } from '@/lib/utils';
import { priceOf, type PlanAction } from '../../plan-upgrade-modal.formatter';

const ACTION_LABELS: Record<PlanAction, string> = {
  CURRENT: 'Your plan',
  SCHEDULED: 'Starts after your paid period',
  UPGRADE: 'Choose this plan',
  DOWNGRADE: 'Move to this plan',
};

interface PlanCardProps {
  plan: PlatformPlan;
  cycle: BillingCycle;
  action: PlanAction;
  onChoose: () => void;
}

export function PlanCard({ plan, cycle, action, onChoose }: PlanCardProps) {
  const yearlySaving = priceOf(plan, 'MONTHLY') * 12 - priceOf(plan, 'YEARLY');
  const canChoose = action === 'UPGRADE' || action === 'DOWNGRADE';

  return (
    <section
      aria-label={plan.name}
      className={cn('flex flex-col gap-4 p-5 rounded-xl border bg-card', action === 'CURRENT' ? 'border-primary' : 'border-border')}
    >
      <div>
        <h3 className="font-bold text-foreground">{plan.name}</h3>
        <p className="mt-1 text-xs text-muted-foreground">{plan.description}</p>
      </div>
      <div>
        <p className="text-2xl font-bold tabular-nums text-foreground">
          {formatCurrency(priceOf(plan, cycle))}
          <span className="text-sm font-normal text-muted-foreground"> a {cycle === 'YEARLY' ? 'year' : 'month'}</span>
        </p>
        {cycle === 'YEARLY' && yearlySaving > 0 && (
          <p className="text-xs text-emerald-700 dark:text-emerald-400">{formatCurrency(yearlySaving)} less than paying every month</p>
        )}
      </div>
      <ul className="flex-1 space-y-1.5 pt-4 border-t border-border text-xs">
        {toPlanFeatures(plan.featureEntitlements).map((feature) => (
          <li key={feature} className="flex items-start gap-2">
            <Check className="w-3.5 h-3.5 mt-0.5 text-primary shrink-0" />
            {feature}
          </li>
        ))}
      </ul>
      <Button type="button" variant={action === 'UPGRADE' ? 'default' : 'outline'} onClick={onChoose} disabled={!canChoose}>
        {ACTION_LABELS[action]}
      </Button>
    </section>
  );
}
