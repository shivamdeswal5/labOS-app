import type { InvoicePayment } from '../billing.interface';

export interface PaymentFilter {
  /** Matches the patient, phone, report or bill number, or test. */
  search?: string;
  /** The first day, "2026-12-01". */
  startDate?: string;
}

/** Money received, or given back when the amount is negative. */
export interface ListedPayment extends InvoicePayment {
  invoiceId: string;
  takenByName: string | null;
  patientName: string | null;
  testsBilled: string;
  /** Still to pay on the bill. */
  amountDue: number;
}
