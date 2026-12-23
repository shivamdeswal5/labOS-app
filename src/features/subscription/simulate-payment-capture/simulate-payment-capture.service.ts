import { api } from '@/config/api-client';
import type { SimulatePaymentRequest } from './simulate-payment-capture.interface';

/** Development only: the backend refuses it in production. */
export const simulatePaymentCapture = (request: SimulatePaymentRequest): Promise<{ success: boolean; status: string; message: string }> =>
  api.post<{ success: boolean; status: string; message: string }>('/billing/payments/simulate-capture', request);
