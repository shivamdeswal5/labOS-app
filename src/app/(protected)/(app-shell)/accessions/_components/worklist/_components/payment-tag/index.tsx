import type { DetailedReport } from '@/features/reports/reports.interface';
import { cn } from '@/lib/utils';

const TONES = {
  paid: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500/20',
  unpaid: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border-amber-500/20',
};

/** Whether the bill of this sample is paid. Renders nothing when there is no bill. */
export function PaymentTag({ invoice }: Pick<DetailedReport, 'invoice'>) {
  if (!invoice) return null;
  const isPaid = invoice.paymentStatus === 'PAID';
  return (
    <span className={cn('text-[9px] font-bold px-1.5 py-0.5 rounded border', isPaid ? TONES.paid : TONES.unpaid)}>
      {isPaid ? ['PAID', invoice.paymentMethod].filter(Boolean).join(' • ') : `₹${invoice.totalAmount} UNPAID`}
    </span>
  );
}
