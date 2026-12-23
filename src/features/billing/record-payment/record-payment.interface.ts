import type { PaymentMethod } from '@/features/billing/billing.interface';

export interface RecordPaymentRequest {
  amount: number;
  paymentMethod: PaymentMethod;
  notes?: string;
}
