import type { Expense, Invoice, InvoiceItem } from './billing.interface';

/** The same record as the backend sends it: Postgres decimals arrive as text. */
type WithTextAmounts<TRecord, TKey extends keyof TRecord> = Omit<TRecord, TKey> & Record<TKey, number | string>;

type InvoiceItemResponse = WithTextAmounts<InvoiceItem, 'unitPrice' | 'total'>;
export type InvoiceResponse = Omit<
  WithTextAmounts<Invoice, 'subtotal' | 'discount' | 'totalAmount' | 'paidAmount'>,
  'items' | 'testsBilled'
> & { items?: InvoiceItemResponse[]; testsBilled?: string };
export type ExpenseResponse = WithTextAmounts<Expense, 'amount'>;

export const toInvoice = (invoice: InvoiceResponse): Invoice => {
  const items = (invoice.items ?? []).map((item) => ({ ...item, unitPrice: Number(item.unitPrice), total: Number(item.total) }));
  return {
    ...invoice,
    items,
    // Only the list and detail calls add this text; a just-created invoice carries its items alone.
    testsBilled: invoice.testsBilled ?? items.map((item) => item.description).join(', '),
    subtotal: Number(invoice.subtotal),
    discount: Number(invoice.discount),
    totalAmount: Number(invoice.totalAmount),
    paidAmount: Number(invoice.paidAmount),
  };
};

export const toExpense = (expense: ExpenseResponse): Expense => ({ ...expense, amount: Number(expense.amount) });
