'use client';

import { useState } from 'react';
import { QueryErrorState } from '@/components/shared';
import { PlanUpgradeModal } from '@/components/shared/plan-upgrade-modal';
import { ScheduledPlanChange } from '@/components/shared/scheduled-plan-change';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetSubscription } from '@/features/subscription/get-subscription/use-get-subscription';
import { CurrentPlan } from './_components/current-plan';
import { PaymentHistory } from './_components/payment-history';

/** The lab's Pathiq plan and what it paid for it. */
export function PlanSection() {
  const { data: subscription, isLoading, error, refetch, isFetching } = useGetSubscription();
  const [isPlansOpen, setIsPlansOpen] = useState(false);

  return (
    <div className="space-y-8">
      {isLoading && <Skeleton className="h-18 w-72 max-w-full" />}
      {error && <QueryErrorState title="Your plan could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />}
      {subscription && (
        <>
          <ScheduledPlanChange subscription={subscription} />
          <CurrentPlan subscription={subscription} onChangePlan={() => setIsPlansOpen(true)} />
        </>
      )}
      <PaymentHistory />
      {isPlansOpen && <PlanUpgradeModal onClose={() => setIsPlansOpen(false)} />}
    </div>
  );
}
