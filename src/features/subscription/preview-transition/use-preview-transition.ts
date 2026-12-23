'use client';

import { useQuery } from '@tanstack/react-query';
import { subscriptionQueryKeys } from '../subscription.query-keys';
import type { BillingCycle, PlanSlug } from '../subscription.interface';
import { previewTransition } from './preview-transition.service';

export const usePreviewTransition = (planSlug: PlanSlug | null, billingCycle: BillingCycle, enabled = true) =>
  useQuery({
    queryKey: subscriptionQueryKeys.transitionPreview(planSlug, billingCycle),
    queryFn: () => previewTransition(planSlug!, billingCycle),
    enabled: Boolean(enabled && planSlug),
    staleTime: 60 * 1000,
  });
