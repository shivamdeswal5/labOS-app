import { Printer } from 'lucide-react';
import { CutText } from '@/components/shared/cut-text';
import { Button } from '@/components/ui/button';
import type { Invoice } from '@/features/billing/billing.interface';
import { amountDueOf } from '@/lib/amount-due';
import { PAYMENT_METHOD_LABELS } from '@/lib/billing-labels';
import { formatCurrency, formatDateTime } from '@/lib/formatters';
import { isPending } from '../../filter-invoices';
import { InvoiceStatusBadge } from '../invoice-status-badge';

interface InvoiceTableProps {
  invoices: Invoice[];
  onViewReceipt: (invoice: Invoice) => void;
  onSettle: (invoice: Invoice) => void;
}

const COLUMNS = ['Bill', 'Patient and tests', 'Total', 'Status', ''];

function InvoiceAmount({ invoice }: { invoice: Invoice }) {
  return (
    <>
      <p className="font-semibold">{formatCurrency(invoice.totalAmount)}</p>
      {invoice.paymentStatus === 'PARTIALLY_PAID' && <p className="text-caution">{formatCurrency(amountDueOf(invoice))} left</p>}
    </>
  );
}

function InvoiceActions({ invoice, onViewReceipt, onSettle }: Omit<InvoiceTableProps, 'invoices'> & { invoice: Invoice }) {
  return (
    <div className="flex items-center justify-end gap-2">
      {isPending(invoice) && (
        <Button type="button" variant="outline" onClick={() => onSettle(invoice)} className="text-primary">
          Take payment
        </Button>
      )}
      <Button type="button" variant="ghost" onClick={() => onViewReceipt(invoice)}>
        <Printer className="size-4.5" />
        {isPending(invoice) ? 'Bill' : 'Receipt'}
      </Button>
    </div>
  );
}

/** A table on wide screens, cards on phones. */
export function InvoiceTable({ invoices, onViewReceipt, onSettle }: InvoiceTableProps) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl bg-card shadow-sheet md:block">
        <table className="w-full text-left">
          <thead className="border-b border-line text-muted-foreground">
            <tr>
              {COLUMNS.map((column) => (
                <th key={column} className="px-4 py-3 font-medium">
                  {column || <span className="sr-only">Actions</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="hover:bg-secondary">
                <td className="px-4 py-3 whitespace-nowrap">
                  <p className="font-semibold">{invoice.invoiceNumber}</p>
                  <p className="text-muted-foreground">{formatDateTime(invoice.createdAt)}</p>
                </td>
                {/* A width of 0 with w-full lets the long names take what the other columns leave. */}
                <td className="w-full max-w-0 px-4 py-3">
                  <CutText className="font-medium">{invoice.patientName ?? 'Name not recorded'}</CutText>
                  <CutText className="text-muted-foreground">{invoice.testsBilled}</CutText>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <InvoiceAmount invoice={invoice} />
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <InvoiceStatusBadge status={invoice.paymentStatus} />
                  {invoice.paymentMethod && <p className="text-muted-foreground">{PAYMENT_METHOD_LABELS[invoice.paymentMethod]}</p>}
                </td>
                <td className="px-4 py-3">
                  <InvoiceActions invoice={invoice} onViewReceipt={onViewReceipt} onSettle={onSettle} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-2.5 md:hidden">
        {invoices.map((invoice) => (
          <li key={invoice.id} className="space-y-3 rounded-2xl bg-card p-4 shadow-sheet">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold">{invoice.patientName ?? 'Name not recorded'}</p>
                <p className="text-muted-foreground">
                  {invoice.invoiceNumber}, {formatDateTime(invoice.createdAt)}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <InvoiceAmount invoice={invoice} />
              </div>
            </div>
            <p className="text-muted-foreground">{invoice.testsBilled}</p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <InvoiceStatusBadge status={invoice.paymentStatus} />
              <InvoiceActions invoice={invoice} onViewReceipt={onViewReceipt} onSettle={onSettle} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
