import type { BillingCycle, PlanSlug } from './subscription.interface';

/** Every query key of the subscription area. Invalidate through these, never with hand-typed arrays. */
export const subscriptionQueryKeys = {
  /** Prefix: the lab's plan, its invoices and price previews. */
  all: ['subscription'] as const,
  plans: () => [...subscriptionQueryKeys.all, 'plans'] as const,
  current: () => [...subscriptionQueryKeys.all, 'current'] as const,
  invoices: () => [...subscriptionQueryKeys.all, 'invoices'] as const,
  transitionPreview: (planSlug: PlanSlug | null, billingCycle: BillingCycle) =>
    [...subscriptionQueryKeys.all, 'transition-preview', { planSlug, billingCycle }] as const,
};
