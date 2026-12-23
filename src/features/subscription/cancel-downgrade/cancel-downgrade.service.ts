import { api } from '@/config/api-client';

export const cancelDowngrade = (): Promise<{ message: string }> =>
  api.delete<{ message: string }>('/billing/subscriptions/cancel-downgrade');
