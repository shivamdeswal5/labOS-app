import { NotificationStatusBadge } from '@/components/shared/notification-status-badge';
import type { NotificationLog } from '@/features/notifications/notifications.interface';
import { formatDateTime } from '@/lib/formatters';

interface MessageCardProps {
  message: NotificationLog;
  onOpen: (message: NotificationLog) => void;
}

export function MessageCard({ message, onOpen }: MessageCardProps) {
  return (
    <button type="button" onClick={() => onOpen(message)} className="w-full p-3.5 space-y-1.5 text-left text-xs active:bg-muted/40">
      <span className="flex items-start justify-between gap-2">
        <span className="font-semibold text-sm text-foreground">{message.recipientName}</span>
        <NotificationStatusBadge status={message.status} deliveredAt={message.deliveredAt} />
      </span>
      <span className="block text-muted-foreground">
        <span className="font-mono">{message.destination}</span>
        {message.payload?.reportNumber && `, report ${message.payload.reportNumber}`}
      </span>
      <span className="block text-muted-foreground">{formatDateTime(message.sentAt ?? message.createdAt)}</span>
      {message.status === 'FAILED' && message.failureReason && <span className="block text-destructive">{message.failureReason}</span>}
    </button>
  );
}
