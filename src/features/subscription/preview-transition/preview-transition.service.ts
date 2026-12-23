import { api } from '@/config/api-client';
import type { PlanSlug, BillingCycle } from '../subscription.interface';
import type { TransitionPreviewResponse } from './preview-transition.interface';

/** What changing to this plan would cost and when it would start. Changes nothing. */
export const previewTransition = (planSlug: PlanSlug, billingCycle: BillingCycle): Promise<TransitionPreviewResponse> =>
  api.get<TransitionPreviewResponse>('/billing/subscriptions/preview-transition', { params: { planSlug, billingCycle } });
