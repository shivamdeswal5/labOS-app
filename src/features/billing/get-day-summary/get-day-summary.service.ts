import { api } from '@/config/api-client';
import type { DaySummary } from './get-day-summary.interface';

export const getDaySummary = (): Promise<DaySummary> => api.get<DaySummary>('/billing/day-summary');
