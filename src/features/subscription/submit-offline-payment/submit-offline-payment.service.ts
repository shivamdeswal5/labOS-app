import { api } from '@/config/api-client';
import type { SubmitOfflinePaymentRequest } from './submit-offline-payment.interface';

/** Reports a bank transfer (its 12-digit UTR) for Pathiq to check. */
export const submitOfflinePayment = (request: SubmitOfflinePaymentRequest): Promise<{ success: boolean; utrNumber: string; message: string }> =>
  api.post<{ success: boolean; utrNumber: string; message: string }>('/billing/payments/offline-utr', request);
