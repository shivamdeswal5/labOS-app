import type { PlanSlug, BillingCycle } from '@/features/subscription/subscription.interface';

export interface CreateOrderRequest {
  planSlug: PlanSlug;
  billingCycle: BillingCycle;
  planId?: string;
}

export interface GatewayOrderResponse {
  orderId: string;
  keyId: string;
  amount: number;
  amountInPaise?: number;
  currency: string;
  planName?: string;
  labName?: string;
  alreadyFulfilled?: boolean;
}
