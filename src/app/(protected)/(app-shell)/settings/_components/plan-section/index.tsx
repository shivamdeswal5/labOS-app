'use client';

import { useState } from 'react';
import { QueryErrorState, TableSkeleton } from '@/components/shared';
import { PlanUpgradeModal } from '@/components/shared/plan-upgrade-modal';
import { ScheduledPlanChange } from '@/components/shared/scheduled-plan-change';
import { useGetSubscription } from '@/features/subscription/get-subscription/use-get-subscription';
import { CurrentPlan } from './_components/current-plan';
import { PaymentHistory } from './_components/payment-history';

/** The lab's LabOS plan and what it paid for it. */
export function PlanSection() {
  const { data: subscription, isLoading, error, refetch, isFetching } = useGetSubscription();
  const [isPlansOpen, setIsPlansOpen] = useState(false);

  return (
    <div className="space-y-5">
      {isLoading && <TableSkeleton rows={3} columns={3} />}
      {error && <QueryErrorState title="Your plan could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />}
      {subscription && (
        <>
          <ScheduledPlanChange subscription={subscription} />
          <CurrentPlan subscription={subscription} onChangePlan={() => setIsPlansOpen(true)} />
        </>
      )}
      <PaymentHistory />
      <PlanUpgradeModal isOpen={isPlansOpen} onClose={() => setIsPlansOpen(false)} />
    </div>
  );
}
