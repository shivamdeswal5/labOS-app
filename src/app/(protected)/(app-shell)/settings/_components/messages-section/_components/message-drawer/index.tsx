'use client';

import Link from 'next/link';
import type { SendableReport } from '@/components/shared/send-whatsapp-modal/send-whatsapp-modal.interface';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import type { NotificationLog } from '@/features/notifications/notifications.interface';
import { formatDateTime } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { CHANNEL_LABELS, STATUS_WORDS } from '../../messages-section.constants';
import { toSendableReport } from '../../messages-section.formatter';

interface MessageDrawerProps {
  message: NotificationLog;
  onClose: () => void;
  onSendAgain: (report: SendableReport) => void;
}

/** One message exactly as it was written, and what happened to it. */
export function MessageDrawer({ message, onClose, onSendAgain }: MessageDrawerProps) {
  const report = toSendableReport(message);
  const { text, className } = STATUS_WORDS[message.status];
  const times = [
    { label: 'Written', at: message.createdAt },
    { label: 'Sent', at: message.sentAt },
    { label: 'Delivered', at: message.deliveredAt },
  ];

  return (
    <Drawer isOpen onClose={onClose} title={message.recipientName} description={`${CHANNEL_LABELS[message.channel]} ${message.destination}`}>
      <div className="space-y-5 pt-1">
        <p className={cn('font-semibold', className)}>{message.failureReason ? `${text}. ${message.failureReason}` : text}</p>
        <p className="rounded-[4px_18px_18px_18px] bg-secondary px-4.5 py-4 whitespace-pre-wrap wrap-anywhere">{message.messageContent}</p>
        <dl className="space-y-1.5">
          {times.map(
            ({ label, at }) =>
              at && (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd>{formatDateTime(at)}</dd>
                </div>
              ),
          )}
        </dl>
        {report && (
          <div className="flex flex-wrap gap-2.5">
            <Button
              type="button"
              onClick={() => {
                onClose();
                onSendAgain(report);
              }}
            >
              Send again
            </Button>
            <Button asChild variant="outline">
              <Link href={`/reports/${report.id}/preview?from=messages`}>Open report</Link>
            </Button>
          </div>
        )}
      </div>
    </Drawer>
  );
}
