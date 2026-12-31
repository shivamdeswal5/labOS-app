'use client';

import { useState } from 'react';
import { QueryErrorState } from '@/components/shared';
import { SendWhatsAppModal } from '@/components/shared/send-whatsapp-modal';
import type { SendableReport } from '@/components/shared/send-whatsapp-modal/send-whatsapp-modal.interface';
import { Button } from '@/components/ui/button';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { useListNotifications } from '@/features/notifications/list-notifications/use-list-notifications';
import type { NotificationLog } from '@/features/notifications/notifications.interface';
import { formatMoment } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { MessageDrawer } from './_components/message-drawer';
import { RECIPIENT_LABELS, STATUS_WORDS } from './messages-section.constants';
import { toSendableReport } from './messages-section.formatter';

const TABS = [
  { value: 'ALL', label: 'All' },
  { value: 'FAILED', label: 'Not delivered' },
] as const;
const SHOWN_AT_ONCE = 25;

/** Messages to patients and doctors, newest first. */
export function MessagesSection() {
  const [filter, setFilter] = useState<(typeof TABS)[number]['value']>('ALL');
  const [limit, setLimit] = useState(SHOWN_AT_ONCE);
  const [openMessage, setOpenMessage] = useState<NotificationLog | null>(null);
  const [reportToSend, setReportToSend] = useState<SendableReport | null>(null);
  const { data, error, refetch, isFetching, isPlaceholderData } = useListNotifications({ status: filter === 'ALL' ? undefined : filter, page: 1, limit });

  return (
    <div className="space-y-4">
      <SegmentedTabs label="Which messages" tabs={TABS} value={filter} onChange={setFilter} />
      {error && !data && <QueryErrorState title="The messages could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />}
      {!data && !error && (
        <div role="status" aria-label="Loading the messages" className="space-y-6 py-2">
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-11" />
          ))}
        </div>
      )}
      {data?.total === 0 && (
        <p className="py-6 text-muted-foreground">
          {filter === 'ALL' ? 'No messages yet. They appear here when you send a report on WhatsApp.' : 'Every message that Pathiq could follow was delivered.'}
        </p>
      )}
      {data && (
        <ul aria-busy={isPlaceholderData} className="divide-y divide-line aria-busy:opacity-50">
          {data.data.map((message) => {
            const { text, className } = STATUS_WORDS[message.status];
            const report = toSendableReport(message);
            return (
              <li key={message.id} className="flex items-center gap-4 py-1">
                <button type="button" onClick={() => setOpenMessage(message)} className="-ml-3 min-w-0 flex-1 rounded-[14px] px-3 py-2.5 text-left hover:bg-accent">
                  <span className="block text-base font-semibold wrap-anywhere">{message.recipientName}</span>
                  <span className="block text-muted-foreground">
                    {[RECIPIENT_LABELS[message.recipientType], message.payload?.reportNumber && `report ${message.payload.reportNumber}`, formatMoment(message.sentAt ?? message.createdAt)]
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                  <span className={cn('block', className)}>{message.failureReason ? `${text}. ${message.failureReason}` : text}</span>
                </button>
                {message.status === 'FAILED' && report && (
                  <Button type="button" variant="outline" onClick={() => setReportToSend(report)}>
                    Send again
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {data && data.data.length < data.total && (
        <Button type="button" variant="outline" disabled={isFetching} onClick={() => setLimit(limit + SHOWN_AT_ONCE)}>
          Show more
        </Button>
      )}
      {openMessage && <MessageDrawer message={openMessage} onClose={() => setOpenMessage(null)} onSendAgain={setReportToSend} />}
      {reportToSend && <SendWhatsAppModal report={reportToSend} onClose={() => setReportToSend(null)} />}
    </div>
  );
}
