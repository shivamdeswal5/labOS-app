import { api } from '@/config/api-client';
import type { PlanSlug, BillingCycle } from '../subscription.interface';

/** The lab keeps its current plan until the paid period ends. */
export const scheduleDowngrade = (request: { planSlug: PlanSlug; billingCycle?: BillingCycle }): Promise<{ message: string }> =>
  api.post<{ message: string }>('/billing/subscriptions/schedule-downgrade', request);
