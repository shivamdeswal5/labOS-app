'use client';

import { FormError } from '@/components/form/form-error';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useScheduleDowngrade } from '@/features/subscription/schedule-downgrade/use-schedule-downgrade';
import type { BillingCycle, PlatformPlan, TenantSubscription } from '@/features/subscription/subscription.interface';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { priceOf } from '../../plan-upgrade-modal.formatter';

interface DowngradeDialogProps {
  plan: PlatformPlan;
  cycle: BillingCycle;
  subscription: TenantSubscription;
  onClose: () => void;
  onDone: (message: string) => void;
}

export function DowngradeDialog({ plan, cycle, subscription, onClose, onDone }: DowngradeDialogProps) {
  const scheduleDowngrade = useScheduleDowngrade();
  const startDate = formatDate(subscription.currentPeriodEnd);

  const confirm = () =>
    scheduleDowngrade.mutate(
      { planSlug: plan.slug, billingCycle: cycle },
      { onSuccess: () => onDone(`You move to ${plan.name} on ${startDate}.`) },
    );

  return (
    <Modal isOpen onClose={onClose} title={`Move to ${plan.name}`}>
      <div className="space-y-4 text-sm">
        <FormError title="Your plan was not changed" error={scheduleDowngrade.error} />
        <p>
          You keep {subscription.planName} until <strong>{startDate}</strong>. After that, {plan.name} costs{' '}
          <strong>
            {formatCurrency(priceOf(plan, cycle))} a {cycle === 'YEARLY' ? 'year' : 'month'}
          </strong>{' '}
          plus GST. You pay nothing today.
        </p>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Keep {subscription.planName}
          </Button>
          <Button type="button" size="sm" onClick={confirm} disabled={scheduleDowngrade.isPending}>
            {scheduleDowngrade.isPending ? 'Saving…' : `Move on ${startDate}`}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
