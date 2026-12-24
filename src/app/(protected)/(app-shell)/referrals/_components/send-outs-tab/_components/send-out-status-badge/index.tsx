import type { OutsourcedTestStatus } from '@/features/referrals/referrals.interface';
import { cn } from '@/lib/utils';
import { SEND_OUT_STATUS_LABELS } from '../../send-outs-tab.constants';

const STATUS_CLASSES: Record<OutsourcedTestStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  SENT: 'bg-blue-50 text-blue-700 border-blue-200',
  RECEIVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-muted text-muted-foreground border-border',
};

export function SendOutStatusBadge({ status }: { status: OutsourcedTestStatus }) {
  return (
    <span className={cn('inline-block px-2 py-0.5 rounded-full border text-sm font-semibold whitespace-nowrap', STATUS_CLASSES[status])}>
      {SEND_OUT_STATUS_LABELS[status]}
    </span>
  );
}
