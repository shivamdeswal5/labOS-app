'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { subscriptionService } from './subscription.service';
import {
  PlatformPlan,
  TenantSubscription,
  CreateOrderPayload,
  GatewayOrderResponse,
  PlanSlug,
} from '../types';

export const SUBSCRIPTION_QUERY_KEYS = {
  plans: ['platform-plans'] as const,
  subscription: ['tenant-subscription'] as const,
  invoices: ['tenant-invoices'] as const,
};

export function usePublicPlansQuery() {
  return useQuery<PlatformPlan[]>({
    queryKey: SUBSCRIPTION_QUERY_KEYS.plans,
    queryFn: async () => {
      const plans = await subscriptionService.getPublicPlans();
      return Array.isArray(plans) ? plans : [];
    },
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

export function useTenantSubscriptionQuery() {
  return useQuery<TenantSubscription>({
    queryKey: SUBSCRIPTION_QUERY_KEYS.subscription,
    queryFn: () => subscriptionService.getTenantSubscription(),
    staleTime: 30 * 1000,
    retry: 1,
  });
}

export function usePreviewTransitionQuery(
  planSlug: PlanSlug | null,
  billingCycle: string,
  enabled: boolean = true,
) {
  return useQuery({
    queryKey: ['subscription-transition-preview', planSlug, billingCycle],
    queryFn: () => subscriptionService.previewTransition(planSlug!, billingCycle),
    enabled: Boolean(enabled && planSlug),
    staleTime: 60 * 1000,
  });
}

export function useCreateSubscriptionOrderMutation() {
  const queryClient = useQueryClient();

  return useMutation<GatewayOrderResponse, Error, CreateOrderPayload>({
    mutationFn: (payload) => subscriptionService.createSubscriptionOrder(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_QUERY_KEYS.subscription });
    },
  });
}

export function useTenantInvoicesQuery() {
  return useQuery({
    queryKey: SUBSCRIPTION_QUERY_KEYS.invoices,
    queryFn: () => subscriptionService.getTenantInvoices(),
    staleTime: 30 * 1000,
  });
}
