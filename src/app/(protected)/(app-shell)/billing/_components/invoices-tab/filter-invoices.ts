import type { Invoice, PaymentMethod } from '@/features/billing/billing.interface';

export type InvoiceStatusFilter = 'ALL' | 'PAID' | 'PENDING';

export interface InvoiceFilter {
  search: string;
  status: InvoiceStatusFilter;
  method: PaymentMethod | null;
}

/** Still owes money: nothing paid yet, or only a part. */
export const isPending = (invoice: Invoice) =>
  invoice.paymentStatus === 'UNPAID' || invoice.paymentStatus === 'PARTIALLY_PAID';

const matchesStatus = (invoice: Invoice, status: InvoiceStatusFilter) =>
  status === 'ALL' || (status === 'PAID' ? invoice.paymentStatus === 'PAID' : isPending(invoice));

export function filterInvoices(invoices: Invoice[], { search, status, method }: InvoiceFilter): Invoice[] {
  const term = search.trim().toLowerCase();
  return invoices.filter(
    (invoice) =>
      matchesStatus(invoice, status) &&
      (!method || invoice.paymentMethod === method) &&
      [invoice.invoiceNumber, invoice.patientName, invoice.patientMrn, invoice.patientPhone, invoice.testsBilled].some((text) =>
        (text ?? '').toLowerCase().includes(term),
      ),
  );
}
