'use client';

import { NotificationStatusBadge } from '@/components/shared/notification-status-badge';
import { Button } from '@/components/ui/button';
import type { NotificationLog } from '@/features/notifications/notifications.interface';
import { useResendNotification } from '@/features/notifications/resend-notification/use-resend-notification';
import { formatDateTime } from '@/lib/formatters';

interface MessageEntryProps {
  message: NotificationLog;
}

export function MessageEntry({ message }: MessageEntryProps) {
  const resend = useResendNotification();
  // The server answers normally even when the provider refused the message, so read the status it returns.
  const isResent = resend.data !== undefined && resend.data.status !== 'FAILED';
  const failure = resend.error?.message ?? resend.data?.failureReason ?? message.failureReason;

  return (
    <li className="py-3 space-y-1.5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span>
          <span className="font-semibold text-foreground">{message.recipientName}</span>{' '}
          <span className="font-mono text-xs text-muted-foreground">{message.destination}</span>
        </span>
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          {formatDateTime(message.sentAt ?? message.createdAt)}
          <NotificationStatusBadge status={message.status} deliveredAt={message.deliveredAt} />
        </span>
      </div>
      <p className="text-xs text-muted-foreground whitespace-pre-wrap break-words">{message.messageContent}</p>
      {message.status === 'FAILED' && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-destructive">{isResent ? 'Sent again.' : (failure ?? 'The message failed. Check the phone number.')}</span>
          {!isResent && (
            <Button type="button" size="sm" variant="outline" onClick={() => resend.mutate({ id: message.id })} disabled={resend.isPending}>
              {resend.isPending ? 'Sending…' : 'Send again'}
            </Button>
          )}
        </div>
      )}
    </li>
  );
}
