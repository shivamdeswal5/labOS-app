import type { ComponentType } from 'react';
import { AlertCircle, Check, CheckCheck, Clock } from 'lucide-react';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import type { NotificationStatus } from '@/features/notifications/notifications.interface';
import { formatDateTime } from '@/lib/formatters';
import { cn } from '@/lib/utils';

const NEUTRAL = 'bg-muted text-foreground border-border';

const STATUSES: Record<NotificationStatus, { label: string; icon: ComponentType<{ className?: string }>; className: string; hint: string }> = {
  READ: {
    label: 'Read',
    icon: CheckCheck,
    className:'bg-sky-50 text-sky-700 border-sky-200',
    hint: 'The person has read the message.',
  },
  DELIVERED: {
    label: 'Delivered',
    icon: CheckCheck,
    className:'bg-emerald-50 text-emerald-700 border-emerald-200',
    hint: 'The message reached the phone.',
  },
  SENT: { label: 'Sent', icon: Check, className: NEUTRAL, hint: 'Sent. Delivery is not confirmed yet.' },
  PENDING: {
    label: 'Waiting',
    icon: Clock,
    className:'bg-amber-50 text-amber-700 border-amber-200',
    hint: 'Waiting to be sent.',
  },
  OPENED_IN_WHATSAPP: {
    label: 'Opened in WhatsApp',
    icon: WhatsAppIcon,
    className: NEUTRAL,
    hint: 'Staff opened WhatsApp with this message. Pathiq cannot see whether it was sent.',
  },
  FAILED: {
    label: 'Failed',
    icon: AlertCircle,
    className:'bg-red-50 text-red-700 border-red-200',
    hint: 'The message was not sent. Check the phone number.',
  },
};

interface NotificationStatusBadgeProps {
  /** Nothing when no message was ever prepared. */
  status?: NotificationStatus | null;
  deliveredAt?: string | null;
}

export function NotificationStatusBadge({ status, deliveredAt }: NotificationStatusBadgeProps) {
  const shape = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-sm font-semibold whitespace-nowrap';
  if (!status) return <span className={cn(shape, 'bg-muted text-muted-foreground border-border')}>Not sent</span>;

  const { label, icon: Icon, className, hint } = STATUSES[status];
  return (
    <span className={cn(shape, className)} title={deliveredAt ? `${hint} ${formatDateTime(deliveredAt)}` : hint}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      {label}
    </span>
  );
}
