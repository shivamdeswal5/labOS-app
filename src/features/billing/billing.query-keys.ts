import type { PageRequest } from '@/lib/page';
import type { ExpenseFilter } from './list-expenses/list-expenses.interface';
import type { InvoiceFilter } from './list-invoices/list-invoices.interface';
import type { PaymentFilter } from './list-payments/list-payments.interface';

/** Every query key of the billing area. Invalidate through these, never with hand-typed arrays. */
export const billingQueryKeys = {
  /** Prefix: invalidating it refreshes invoices, expenses and the totals. */
  all: ['billing'] as const,
  invoices: (filter: InvoiceFilter, page: PageRequest) => [...billingQueryKeys.all, 'invoices', filter, page] as const,
  invoice: (id: string) => [...billingQueryKeys.all, 'invoice', id] as const,
  payments: (filter: PaymentFilter, page: PageRequest) => [...billingQueryKeys.all, 'payments', filter, page] as const,
  daySummary: () => [...billingQueryKeys.all, 'day-summary'] as const,
  cashBook: () => [...billingQueryKeys.all, 'cash-book'] as const,
  expenses: (filter: ExpenseFilter, page: PageRequest) => [...billingQueryKeys.all, 'expenses', filter, page] as const,
  financialSummary: (startDate: string) => [...billingQueryKeys.all, 'financial-summary', { startDate }] as const,
};
