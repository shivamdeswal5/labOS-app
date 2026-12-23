/** The plan picked on the marketing site, kept from the sign-up page until the lab is created. */
const PLAN_KEY = 'labos_selected_plan';
const BILLING_CYCLE_KEY = 'labos_selected_billing';

const PLANS = ['STARTER', 'GROWTH', 'SCALE'];
const BILLING_CYCLES = ['MONTHLY', 'YEARLY'];

export function rememberChosenPlan(searchParams: Pick<URLSearchParams, 'get'>): void {
  const plan = searchParams.get('plan')?.toUpperCase() ?? '';
  const billingCycle = searchParams.get('billing')?.toUpperCase() ?? '';
  if (PLANS.includes(plan)) sessionStorage.setItem(PLAN_KEY, plan);
  if (BILLING_CYCLES.includes(billingCycle)) sessionStorage.setItem(BILLING_CYCLE_KEY, billingCycle);
}

export function getChosenPlan(): { planSlug: string; billingCycle: string } {
  return {
    planSlug: sessionStorage.getItem(PLAN_KEY) ?? 'STARTER',
    billingCycle: sessionStorage.getItem(BILLING_CYCLE_KEY) ?? 'MONTHLY',
  };
}

export function forgetChosenPlan(): void {
  sessionStorage.removeItem(PLAN_KEY);
  sessionStorage.removeItem(BILLING_CYCLE_KEY);
}
