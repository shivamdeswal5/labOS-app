import type { OutsourcedTestStatus } from '@/features/referrals/referrals.interface';

export const SEND_OUT_STATUS_LABELS: Record<OutsourcedTestStatus, string> = {
  PENDING: 'Not sent yet',
  SENT: 'Sent',
  RECEIVED: 'Result received',
  CANCELLED: 'Cancelled',
};
