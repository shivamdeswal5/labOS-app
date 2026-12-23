'use client';

import Link from 'next/link';
import type { SendableReport } from '@/components/shared/send-whatsapp-modal/send-whatsapp-modal.interface';
import { NotificationStatusBadge } from '@/components/shared/notification-status-badge';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import type { NotificationLog } from '@/features/notifications/notifications.interface';
import { formatDateTime } from '@/lib/formatters';
import { CHANNEL_LABELS, RECIPIENT_LABELS } from '../../messages-tab.constants';
import { toSendableReport } from '../../messages-tab.formatter';

interface MessageDetailModalProps {
  message: NotificationLog;
  onClose: () => void;
  onSendAgain: (report: SendableReport) => void;
}

export function MessageDetailModal({ message, onClose, onSendAgain }: MessageDetailModalProps) {
  const report = toSendableReport(message);
  const times = [
    { label: 'Created', at: message.createdAt },
    { label: 'Sent', at: message.sentAt },
    { label: 'Delivered', at: message.deliveredAt },
  ].filter(({ at }) => at);

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`Message to ${message.recipientName}`}
      description={`${RECIPIENT_LABELS[message.recipientType]}, ${CHANNEL_LABELS[message.channel]} ${message.destination}`}
    >
      <div className="space-y-4 text-sm">
        <NotificationStatusBadge status={message.status} deliveredAt={message.deliveredAt} />
        {message.failureReason && <p className="text-destructive">{message.failureReason}</p>}
        <p className="p-3 rounded-lg bg-muted/60 border border-border text-xs whitespace-pre-wrap break-words">{message.messageContent}</p>
        <dl className="space-y-1 text-xs">
          {times.map(({ label, at }) => (
            <div key={label} className="flex justify-between">
              <dt className="text-muted-foreground">{label}</dt>
              <dd>{formatDateTime(at)}</dd>
            </div>
          ))}
        </dl>
        {report && (
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button asChild variant="outline" size="sm">
              <Link href={`/reports/${report.id}/preview`}>Open report</Link>
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                onClose();
                onSendAgain(report);
              }}
            >
              Send again
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
