'use client';

import { useState } from 'react';
import { QueryErrorState, TableSkeleton } from '@/components/shared';
import { Modal } from '@/components/ui/modal';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { useGetSubscription } from '@/features/subscription/get-subscription/use-get-subscription';
import { useListPlans } from '@/features/subscription/list-plans/use-list-plans';
import type { BillingCycle, PlatformPlan } from '@/features/subscription/subscription.interface';
import { Notice } from '../notice';
import { ScheduledPlanChange } from '../scheduled-plan-change';
import { CheckoutDialog } from './_components/checkout-dialog';
import { DowngradeDialog } from './_components/downgrade-dialog';
import { PlanCard } from './_components/plan-card';
import { planActionFor } from './plan-upgrade-modal.formatter';

const CYCLES = [
  { value: 'MONTHLY', label: 'Pay every month' },
  { value: 'YEARLY', label: 'Pay every year' },
] as const;

interface PlanUpgradeModalProps {
  onClose: () => void;
}

/** All plans, and the way to buy or change one. Shown only when opened, so no page loads the plans for nothing. */
export function PlanUpgradeModal({ onClose }: PlanUpgradeModalProps) {
  const plansQuery = useListPlans();
  const subscriptionQuery = useGetSubscription();
  const [cycle, setCycle] = useState<BillingCycle>('MONTHLY');
  const [chosenPlan, setChosenPlan] = useState<PlatformPlan | null>(null);
  const [doneMessage, setDoneMessage] = useState<string | null>(null);

  const { data: plans } = plansQuery;
  const { data: subscription } = subscriptionQuery;
  const failedQuery = [plansQuery, subscriptionQuery].find((query) => query.isError);
  const chosenAction = chosenPlan && subscription && planActionFor(chosenPlan, cycle, subscription);

  const finish = (message: string) => {
    setChosenPlan(null);
    setDoneMessage(message);
  };

  return (
    <>
      <Modal isOpen={!chosenPlan} onClose={onClose} size="full" title="Plans" description="Prices are without 18% GST.">
        <div className="space-y-4">
          <Notice notice={doneMessage ? { tone: 'success', text: doneMessage } : null} onDismiss={() => setDoneMessage(null)} />
          {failedQuery && (
            <QueryErrorState
              title="The plans could not be loaded"
              error={failedQuery.error}
              onRetry={() => failedQuery.refetch()}
              isRetrying={failedQuery.isFetching}
            />
          )}
          {!failedQuery && !(plans && subscription) && <TableSkeleton rows={4} columns={3} />}
          {plans && subscription && (
            <>
              <ScheduledPlanChange subscription={subscription} />
              <SegmentedTabs label="How often you pay" tabs={CYCLES} value={cycle} onChange={setCycle} className="mx-auto" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {plans.map((plan) => (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    cycle={cycle}
                    action={planActionFor(plan, cycle, subscription)}
                    onChoose={() => {
                      setDoneMessage(null);
                      setChosenPlan(plan);
                    }}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </Modal>

      {chosenPlan && subscription && chosenAction === 'DOWNGRADE' && (
        <DowngradeDialog plan={chosenPlan} cycle={cycle} subscription={subscription} onClose={() => setChosenPlan(null)} onDone={finish} />
      )}
      {chosenPlan && subscription && chosenAction === 'UPGRADE' && (
        <CheckoutDialog plan={chosenPlan} cycle={cycle} subscription={subscription} onClose={() => setChosenPlan(null)} onDone={finish} />
      )}
    </>
  );
}
