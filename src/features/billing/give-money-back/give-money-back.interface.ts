import type { PaymentMethod } from '../billing.interface';

export interface GiveMoneyBackRequest {
  invoiceId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  reason: string;
}
