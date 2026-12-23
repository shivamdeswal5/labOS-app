import { api } from '@/config/api-client';
import type { TenantSubscription } from '../subscription.interface';

export const getSubscription = (): Promise<TenantSubscription> => api.get<TenantSubscription>('/billing/subscription');
