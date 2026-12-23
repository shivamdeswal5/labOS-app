import type { PlanSlug, BillingCycle } from '@/features/subscription/subscription.interface';

export interface TransitionPreviewResponse {
  allowed: boolean;
  reason: string | null;
  transitionType: 'SAME_PLAN' | 'UPGRADE' | 'DOWNGRADE' | 'CYCLE_CHANGE' | 'NEW_ACTIVATION';
  isImmediate: boolean;
  effectiveDate: string;
  currentPlan: {
    id: string;
    slug: PlanSlug;
    name: string;
    priceInr: number;
    billingCycle: BillingCycle;
    periodEnd: string | null;
    daysRemaining: number;
  } | null;
  targetPlan: {
    id: string;
    slug: PlanSlug;
    name: string;
    priceInr: number;
    billingCycle: BillingCycle;
  };
  prorationCreditInPaise: number;
  grossAmountInPaise: number;
  taxGstInPaise: number;
  netAmountInPaise: number;
  explanation: string;
}
