import { api } from '@/config/api-client';
import type { PlatformPlan } from '../subscription.interface';

export const listPlans = (): Promise<PlatformPlan[]> => api.get<PlatformPlan[]>('/billing/plans');
