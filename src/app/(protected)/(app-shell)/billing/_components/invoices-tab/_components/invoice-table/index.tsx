import { CheckCircle, Printer } from 'lucide-react';
import { EllipsisCell } from '@/components/shared';
import { Button } from '@/components/ui/button';
import type { Invoice } from '@/features/billing/billing.interface';
import { PAYMENT_METHOD_LABELS } from '@/lib/billing-labels';
import { formatCurrency, formatDateTime } from '@/lib/formatters';
import { isPending } from '../../filter-invoices';
import { InvoiceStatusBadge } from '../invoice-status-badge';

interface InvoiceTableProps {
  invoices: Invoice[];
  onViewReceipt: (invoice: Invoice) => void;
  onSettle: (invoice: Invoice) => void;
}

const describeMethod = (invoice: Invoice) => (invoice.paymentMethod ? PAYMENT_METHOD_LABELS[invoice.paymentMethod] : '—');
const COLUMNS = ['Bill', 'Date', 'Patient', 'Tests', 'Total', 'Paid by', 'Status', ''];

function InvoiceActions({ invoice, onViewReceipt, onSettle }: Omit<InvoiceTableProps, 'invoices'> & { invoice: Invoice }) {
  return (
    <div className="flex items-center justify-end gap-1.5">
      {isPending(invoice) && (
        <Button type="button" size="sm" onClick={() => onSettle(invoice)} className="gap-1">
          <CheckCircle className="w-3.5 h-3.5" />
          Take payment
        </Button>
      )}
      <Button type="button" size="sm" variant="outline" onClick={() => onViewReceipt(invoice)} className="gap-1">
        <Printer className="w-3.5 h-3.5" />
        {isPending(invoice) ? 'Bill' : 'Receipt'}
      </Button>
    </div>
  );
}

/** A table on wide screens, cards on phones. */
export function InvoiceTable({ invoices, onViewReceipt, onSettle }: InvoiceTableProps) {
  return (
    <>
      <div className="hidden md:block bg-card rounded-lg border border-border overflow-x-auto shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/50 border-b border-border text-muted-foreground">
            <tr>
              {COLUMNS.map((column) => (
                <th key={column} className="py-2.5 px-3 font-semibold">
                  {column || <span className="sr-only">Actions</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="hover:bg-muted/30">
                <td className="py-3 px-3 font-mono font-semibold whitespace-nowrap">{invoice.invoiceNumber}</td>
                <td className="py-3 px-3 text-muted-foreground whitespace-nowrap">{formatDateTime(invoice.createdAt)}</td>
                <td className="py-3 px-3">
                  <EllipsisCell value={invoice.patientName ?? 'Name not recorded'} className="font-medium text-foreground" />
                  <div className="font-mono text-[11px] text-muted-foreground">{invoice.patientMrn ?? '—'}</div>
                </td>
                <td className="py-3 px-3 text-muted-foreground max-w-xs">
                  <EllipsisCell value={invoice.testsBilled} className="text-xs" />
                </td>
                <td className="py-3 px-3 font-mono font-bold whitespace-nowrap">{formatCurrency(invoice.totalAmount)}</td>
                <td className="py-3 px-3 text-muted-foreground whitespace-nowrap">{describeMethod(invoice)}</td>
                <td className="py-3 px-3">
                  <InvoiceStatusBadge status={invoice.paymentStatus} />
                </td>
                <td className="py-3 px-3">
                  <InvoiceActions invoice={invoice} onViewReceipt={onViewReceipt} onSettle={onSettle} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="md:hidden space-y-2.5">
        {invoices.map((invoice) => (
          <li key={invoice.id} className="p-3 bg-card rounded-lg border border-border space-y-2.5 shadow-xs text-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-sm text-foreground">{invoice.patientName ?? 'Name not recorded'}</p>
                <p className="text-muted-foreground">
                  <span className="font-mono">{invoice.invoiceNumber}</span> · {formatDateTime(invoice.createdAt)}
                </p>
              </div>
              <div className="text-right space-y-1">
                <p className="font-mono font-bold text-sm text-foreground">{formatCurrency(invoice.totalAmount)}</p>
                <InvoiceStatusBadge status={invoice.paymentStatus} />
              </div>
            </div>
            <p className="text-muted-foreground line-clamp-1">{invoice.testsBilled}</p>
            <div className="flex items-center justify-between pt-2 border-t border-border">
              <span className="text-muted-foreground">Paid by: {describeMethod(invoice)}</span>
              <InvoiceActions invoice={invoice} onViewReceipt={onViewReceipt} onSettle={onSettle} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
