import type { BillingCycle, PlanSlug, PlatformPlan, TenantSubscription } from '@/features/subscription/subscription.interface';

export type PlanAction = 'CURRENT' | 'SCHEDULED' | 'UPGRADE' | 'DOWNGRADE';

const PLAN_RANK: Record<PlanSlug, number> = { STARTER: 1, GROWTH: 2, SCALE: 3 };
const CYCLE_RANK: Record<BillingCycle, number> = { MONTHLY: 1, YEARLY: 2 };

/** What choosing this plan means for the lab. A smaller plan, or yearly to monthly, starts after the paid period. */
export function planActionFor(plan: PlatformPlan, cycle: BillingCycle, subscription: TenantSubscription): PlanAction {
  if (subscription.scheduledPlanId === plan.id && subscription.scheduledPlanName) return 'SCHEDULED';
  if (subscription.status !== 'ACTIVE') return 'UPGRADE';
  if (subscription.planId === plan.id && subscription.billingCycle === cycle) return 'CURRENT';

  const rankChange = PLAN_RANK[plan.slug] - PLAN_RANK[subscription.planSlug];
  const isSmaller = rankChange < 0 || (rankChange === 0 && CYCLE_RANK[cycle] < CYCLE_RANK[subscription.billingCycle]);
  return isSmaller ? 'DOWNGRADE' : 'UPGRADE';
}

export const priceOf = (plan: PlatformPlan, cycle: BillingCycle): number =>
  Number(cycle === 'YEARLY' ? plan.yearlyPriceInr : plan.monthlyPriceInr);
