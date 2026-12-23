import { NotificationStatusBadge } from '@/components/shared/notification-status-badge';
import { Button } from '@/components/ui/button';
import type { NotificationLog } from '@/features/notifications/notifications.interface';
import { formatDateTime } from '@/lib/formatters';
import { CHANNEL_LABELS, RECIPIENT_LABELS } from '../../messages-tab.constants';

interface MessageTableProps {
  messages: NotificationLog[];
  onOpen: (message: NotificationLog) => void;
}

export function MessageTable({ messages, onOpen }: MessageTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-muted/60 text-muted-foreground border-b border-border">
          <tr>
            <th className="py-2.5 px-3.5 font-semibold">To</th>
            <th className="py-2.5 px-3 font-semibold">Report</th>
            <th className="py-2.5 px-3 font-semibold">By</th>
            <th className="py-2.5 px-3 font-semibold">Date</th>
            <th className="py-2.5 px-3 font-semibold">Status</th>
            <th className="py-2.5 px-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {messages.map((message) => (
            <tr key={message.id} className="hover:bg-muted/40">
              <td className="py-2.5 px-3.5">
                <div className="font-semibold text-foreground">{message.recipientName}</div>
                <div className="text-muted-foreground">
                  {RECIPIENT_LABELS[message.recipientType]}, <span className="font-mono">{message.destination}</span>
                </div>
              </td>
              <td className="py-2.5 px-3 font-mono">{message.payload?.reportNumber ?? '–'}</td>
              <td className="py-2.5 px-3">{CHANNEL_LABELS[message.channel]}</td>
              <td className="py-2.5 px-3 text-muted-foreground">{formatDateTime(message.sentAt ?? message.createdAt)}</td>
              <td className="py-2.5 px-3">
                <NotificationStatusBadge status={message.status} deliveredAt={message.deliveredAt} />
              </td>
              <td className="py-2.5 px-3 text-right">
                <Button type="button" variant="outline" size="sm" onClick={() => onOpen(message)}>
                  Open
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
