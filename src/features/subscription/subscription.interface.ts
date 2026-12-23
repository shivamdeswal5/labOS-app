export type PlanSlug = 'STARTER' | 'GROWTH' | 'SCALE';

export type SubscriptionStatus = 'TRIALING' | 'ACTIVE' | 'GRACE_PERIOD' | 'LOCKED' | 'SUSPENDED' | 'CANCELED';

/** The backend refuses new samples in these states (SubscriptionIntakeGuard). */
export const isIntakeStopped = (status: SubscriptionStatus | undefined): boolean =>
  status === 'LOCKED' || status === 'SUSPENDED';

export type BillingCycle = 'MONTHLY' | 'YEARLY';

/** What a plan includes. The keys are the ones stored with the plan (labOS-service, seed-default-platform-plans). */
export interface PlanFeatureEntitlements {
  max_staff_members?: number;
  max_samples_per_month?: number;
  barcode_generation?: boolean;
  custom_letterhead_calibration?: boolean;
  whatsapp_sharing?: boolean;
  doctor_referral_ledger?: boolean;
  sendout_reference_labs?: boolean;
  pnl_analytics?: boolean;
  home_collection_dispatch?: boolean;
  priority_support?: boolean;
}

export interface PlatformPlan {
  id: string;
  slug: PlanSlug;
  name: string;
  description: string;
  monthlyPriceInr: number;
  yearlyPriceInr: number;
  featureEntitlements: PlanFeatureEntitlements;
  isActive: boolean;
  isPublic: boolean;
}

export interface TenantSubscription {
  id: string;
  labId: string;
  planId: string;
  planSlug: PlanSlug;
  planName: string;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  trialStart: string;
  trialEnd: string;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  gracePeriodEnd: string | null;
  daysRemaining: number;
  effectiveEntitlements: PlanFeatureEntitlements;
  scheduledPlanId?: string | null;
  scheduledPlanSlug?: PlanSlug | null;
  scheduledPlanName?: string | null;
  scheduledBillingCycle?: BillingCycle | null;
  scheduledAt?: string | null;
  customerGstin?: string | null;
}
