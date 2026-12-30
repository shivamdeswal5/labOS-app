import type { PaymentMethod } from '../billing.interface';

export interface InvoiceFilter {
  /** Matches the bill number, patient, phone or test. */
  search?: string;
  /** DUE: nothing paid yet, or only a part. */
  status?: 'PAID' | 'DUE';
  /** At least one payment was made this way. */
  method?: PaymentMethod;
}
