import type { PlanFeatureEntitlements } from '@/features/subscription/subscription.interface';

const FEATURE_LABELS: [keyof PlanFeatureEntitlements, string][] = [
  ['barcode_generation', 'Barcode stickers'],
  ['custom_letterhead_calibration', 'Printing on your own letterhead'],
  ['whatsapp_sharing', 'Reports on WhatsApp'],
  ['doctor_referral_ledger', 'Referring doctors and their accounts'],
  ['sendout_reference_labs', 'Tests sent to other laboratories'],
  ['pnl_analytics', 'Expenses and profit'],
  ['home_collection_dispatch', 'Home collections'],
  ['priority_support', 'Priority support'],
];

/** What a plan includes, from the plan itself, so the list cannot promise anything the plan does not have. */
export function toPlanFeatures(entitlements: PlanFeatureEntitlements): string[] {
  const { max_staff_members: maxStaff, max_samples_per_month: maxSamples } = entitlements;
  return [
    maxStaff && `Up to ${maxStaff} staff`,
    maxSamples && `Up to ${maxSamples.toLocaleString('en-IN')} samples a month`,
    ...FEATURE_LABELS.map(([key, label]) => entitlements[key] === true && label),
  ].filter((feature): feature is string => Boolean(feature));
}
