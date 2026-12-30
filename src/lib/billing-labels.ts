import type { ExpenseCategory, InvoicePaymentStatus, PaymentMethod } from '@/features/billing/billing.interface';

const toOptions = <TValue extends string>(labels: Record<TValue, string>) =>
  (Object.keys(labels) as TValue[]).map((value) => ({ value, label: labels[value] }));

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  UPI: 'UPI',
  CASH: 'Cash',
  CARD: 'Card',
  NET_BANKING: 'Bank transfer',
  OTHER: 'Other',
};
export const PAYMENT_METHOD_OPTIONS = toOptions(PAYMENT_METHOD_LABELS);

export const INVOICE_STATUS_LABELS: Record<InvoicePaymentStatus, string> = {
  PAID: 'Paid',
  PARTIALLY_PAID: 'Partly paid',
  UNPAID: 'Not paid',
  REFUNDED: 'Money given back',
};

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  REAGENTS: 'Reagents and kits',
  CONSUMABLES: 'Tubes and needles',
  EQUIPMENT: 'Equipment',
  RENT: 'Rent',
  UTILITIES: 'Electricity',
  SALARIES: 'Salaries',
  MAINTENANCE: 'Repairs',
  TRAVEL: 'Travel',
  OTHER: 'Other',
};
export const EXPENSE_CATEGORY_OPTIONS = toOptions(EXPENSE_CATEGORY_LABELS);
