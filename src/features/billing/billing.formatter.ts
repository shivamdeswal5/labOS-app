import type { Expense, Invoice, InvoiceItem, InvoicePayment } from './billing.interface';

/** The same record as the backend sends it: Postgres decimals arrive as text. */
type WithTextAmounts<TRecord, TKey extends keyof TRecord> = Omit<TRecord, TKey> & Record<TKey, number | string>;

type InvoiceItemResponse = WithTextAmounts<InvoiceItem, 'unitPrice' | 'total'>;
type InvoicePaymentResponse = WithTextAmounts<InvoicePayment, 'amount'>;
/** A bill without a sample has no payments yet when it is created, so that answer leaves them out. */
export type InvoiceResponse = Omit<
  WithTextAmounts<Invoice, 'subtotal' | 'discount' | 'totalAmount' | 'paidAmount'>,
  'items' | 'payments' | 'testsBilled'
> & { items?: InvoiceItemResponse[]; payments?: InvoicePaymentResponse[]; testsBilled?: string };
export type ExpenseResponse = WithTextAmounts<Expense, 'amount'>;

export const toInvoice = (invoice: InvoiceResponse): Invoice => {
  const items = (invoice.items ?? []).map((item) => ({ ...item, unitPrice: Number(item.unitPrice), total: Number(item.total) }));
  return {
    ...invoice,
    items,
    payments: (invoice.payments ?? []).map((payment) => ({ ...payment, amount: Number(payment.amount) })),
    // Only the list and detail calls add this text; a just-created invoice carries its items alone.
    testsBilled: invoice.testsBilled ?? items.map((item) => item.description).join(', '),
    subtotal: Number(invoice.subtotal),
    discount: Number(invoice.discount),
    totalAmount: Number(invoice.totalAmount),
    paidAmount: Number(invoice.paidAmount),
  };
};

export const toExpense = (expense: ExpenseResponse): Expense => ({ ...expense, amount: Number(expense.amount) });
