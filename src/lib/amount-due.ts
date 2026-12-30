import type { InvoicePaymentStatus } from '@/features/billing/billing.interface';

interface Bill {
  totalAmount: number | string;
  paidAmount: number | string;
  paymentStatus: InvoicePaymentStatus;
}

/** What the patient still has to pay. Every screen and the printed bill use this, so an advance is never asked for twice. */
export const amountDueOf = ({ totalAmount, paidAmount, paymentStatus }: Bill): number =>
  paymentStatus === 'REFUNDED' ? 0 : Math.max(0, Math.round((Number(totalAmount) - Number(paidAmount)) * 100) / 100);
