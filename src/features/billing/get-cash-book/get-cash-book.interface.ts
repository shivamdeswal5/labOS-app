import type { PaymentMethod } from '../billing.interface';

/** Money received on one day in one way. Money given back is taken off. */
export interface DayReceipts {
  date: string;
  paymentMethod: PaymentMethod;
  amount: number;
}

export interface CashCount {
  countedAt: string;
  countedAmount: number;
  /** What should have been there at that moment. */
  expectedAmount: number;
  countedByName: string | null;
}

export interface CashBook {
  /** From the 1st of this month, and at least the last 7 days. Days without money are left out. */
  receipts: DayReceipts[];
  /** Today's cash. */
  drawer: { openingAmount: number; received: number; spent: number; expectedAmount: number };
  countedToday: CashCount | null;
}
