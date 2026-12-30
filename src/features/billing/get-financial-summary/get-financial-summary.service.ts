import { api } from '@/config/api-client';
import type { FinancialSummary } from './get-financial-summary.interface';

/** Bills raised, money received and expenses dated on or after `startDate` (ISO date and time). */
export const getFinancialSummary = (startDate: string): Promise<FinancialSummary> =>
  api.get<FinancialSummary>('/billing/financial-summary', { params: { startDate } });
