import { api } from '@/config/api-client';
import type { SettleCommissionRequest } from './settle-commission.interface';

export const settleCommission = (request: SettleCommissionRequest): Promise<unknown> =>
  api.post('/referrals/commission/settle', request);
