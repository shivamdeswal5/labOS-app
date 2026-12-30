'use client';

import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import type { Invoice } from '@/features/billing/billing.interface';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { INVOICE_STATUS_LABELS, PAYMENT_METHOD_LABELS } from '@/lib/billing-labels';
import { amountDueOf } from '@/lib/amount-due';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/formatters';
import { cn } from '@/lib/utils';

interface InvoiceReceiptModalProps {
  isOpen: boolean;
  invoice: Invoice;
  onClose: () => void;
}

/** Service accounting code for medical laboratory services, which are exempt from GST. */
const SAC_CODE = '999316';

/** The bill or receipt as the patient gets it on paper. It states only what is recorded on the invoice. */
export function InvoiceReceiptModal({ isOpen, invoice, onClose }: InvoiceReceiptModalProps) {
  const { data: lab } = useGetLab();
  const accentColor = lab?.accentColor || '#0f766e';
  const contactLine = [lab?.address, lab?.phoneNumbers?.join(', ')].filter(Boolean).join(' • ');
  const amountDue = amountDueOf(invoice);

  const details = [
    ['Patient', invoice.patientName ?? 'Name not recorded'],
    ['Bill number', invoice.invoiceNumber],
    ['Patient number', invoice.patientMrn ?? '—'],
    ['Date', formatDateTime(invoice.createdAt)],
    ['Phone', invoice.patientPhone ?? '—'],
    ['Payment', INVOICE_STATUS_LABELS[invoice.paymentStatus]],
  ];
  const totals = [
    { label: 'Subtotal', amount: invoice.subtotal },
    ...(invoice.discount > 0 ? [{ label: 'Discount', amount: -invoice.discount }] : []),
    { label: 'Total', amount: invoice.totalAmount, isStrong: true },
    { label: 'Paid', amount: invoice.paidAmount },
    { label: 'Still to pay', amount: amountDue, isStrong: true },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Bill ${invoice.invoiceNumber}`} size="xl" isPrintable>
      <div className="space-y-5 text-sm text-foreground print:p-10">
        <Button type="button" size="sm" onClick={() => window.print()} className="gap-1.5 print:hidden">
          <Printer className="w-3.5 h-3.5" />
          Print
        </Button>

        <div className="border-b-2 pb-4 text-center space-y-1" style={{ borderColor: accentColor }}>
          <p className="font-bold text-base uppercase" style={{ color: accentColor }}>
            {lab?.name}
          </p>
          {lab?.tagline && <p className="text-muted-foreground">{lab.tagline}</p>}
          <p className="text-sm text-muted-foreground">{contactLine}</p>
          <p className="pt-2 font-bold">{invoice.paymentStatus === 'PAID' ? 'Receipt' : 'Bill'}</p>
        </div>

        <dl className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2 print:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label} className="flex gap-2">
              <dt className="text-muted-foreground">{label}:</dt>
              <dd className="min-w-0 font-semibold wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>

        <table className="w-full text-left border border-border">
          <thead className="bg-muted/60 border-b border-border text-muted-foreground">
            <tr>
              <th className="py-2 px-3">Test or service</th>
              <th className="py-2 px-3 text-center">Qty</th>
              <th className="py-2 px-3 text-right">Rate</th>
              <th className="py-2 px-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {invoice.items.map((item) => (
              <tr key={item.id}>
                <td className="py-2 px-3 font-medium">{item.description}</td>
                <td className="py-2 px-3 text-center">{item.quantity}</td>
                <td className="py-2 px-3 text-right">{formatCurrency(item.unitPrice)}</td>
                <td className="py-2 px-3 text-right font-semibold">{formatCurrency(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="grid gap-6 sm:grid-cols-2 print:grid-cols-2">
          <div className="space-y-1 text-muted-foreground">
            {invoice.payments.map((payment) => (
              <p key={payment.id}>
                {formatCurrency(payment.amount)} paid on {formatDate(payment.paidAt)}, {PAYMENT_METHOD_LABELS[payment.paymentMethod]}
                {payment.note && <span className="wrap-anywhere"> ({payment.note})</span>}
              </p>
            ))}
            {invoice.notes && <p className="whitespace-pre-line">Note: {invoice.notes}</p>}
          </div>
          <dl className="space-y-1.5">
            {totals.map(({ label, amount, isStrong }) => (
              <div key={label} className={cn('flex justify-between', isStrong && 'pt-1 border-t border-border font-bold')}>
                <dt>{label}</dt>
                <dd>{formatCurrency(amount)}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="pt-4 border-t border-border text-center text-sm text-muted-foreground">
          SAC {SAC_CODE}. Healthcare services, exempt from GST (Notification 12/2017). Computer-generated, no signature needed.
        </p>
      </div>
    </Modal>
  );
}
