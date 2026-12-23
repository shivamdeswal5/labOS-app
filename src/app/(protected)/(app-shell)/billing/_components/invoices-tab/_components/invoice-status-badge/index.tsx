import type { InvoicePaymentStatus } from '@/features/billing/billing.interface';
import { INVOICE_STATUS_LABELS } from '@/lib/billing-labels';
import { cn } from '@/lib/utils';

const STATUS_CLASSES: Record<InvoicePaymentStatus, string> = {
  PAID: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  PARTIALLY_PAID: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
  UNPAID: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
  REFUNDED: 'bg-muted text-muted-foreground',
};

export function InvoiceStatusBadge({ status }: { status: InvoicePaymentStatus }) {
  return (
    <span className={cn('px-2 py-0.5 rounded text-[11px] font-medium whitespace-nowrap', STATUS_CLASSES[status])}>
      {INVOICE_STATUS_LABELS[status]}
    </span>
  );
}
