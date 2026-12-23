'use client';

import { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { EmptyState, QueryErrorState, TablePagination, TableSkeleton } from '@/components/shared';
import type { SendableReport } from '@/components/shared/send-whatsapp-modal/send-whatsapp-modal.interface';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { useListNotifications } from '@/features/notifications/list-notifications/use-list-notifications';
import type { NotificationLog } from '@/features/notifications/notifications.interface';
import { DEFAULT_PAGE_SIZE } from '@/hooks/use-table-page';
import { useURLState } from '@/hooks/use-url-state';
import { MessageCard } from './_components/message-card';
import { MessageDetailModal } from './_components/message-detail-modal';
import { MessageTable } from './_components/message-table';
import { STATUS_TABS } from './messages-tab.constants';

interface MessagesTabProps {
  onSendAgain: (report: SendableReport) => void;
}

/** Messages to patients and doctors, newest first. The server filters and pages, so nothing older is left out. */
export function MessagesTab({ onSendAgain }: MessagesTabProps) {
  const { getParam, getNumberParam, setParams } = useURLState();
  const [openMessage, setOpenMessage] = useState<NotificationLog | null>(null);
  const status = STATUS_TABS.find(({ value }) => value === getParam('messageStatus'))?.value ?? 'ALL';
  const { data, isLoading, error, refetch, isFetching } = useListNotifications({
    status: status === 'ALL' ? undefined : status,
    page: Math.max(1, getNumberParam('page', 1)),
    limit: Math.max(1, getNumberParam('limit', DEFAULT_PAGE_SIZE)),
  });
  const messages = data?.data ?? [];

  return (
    <div className="space-y-4">
      <SegmentedTabs
        label="Message status"
        tabs={STATUS_TABS}
        value={status}
        onChange={(next) => setParams({ messageStatus: next === 'ALL' ? null : next, page: null })}
      />

      {isLoading && <TableSkeleton rows={6} columns={5} />}
      {error && <QueryErrorState title="The messages could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />}
      {data && data.total === 0 && (
        <EmptyState
          icon={MessageSquare}
          title="No messages"
          description={status === 'ALL' ? 'Messages appear here when you send a report on WhatsApp.' : 'No message has this status.'}
        />
      )}

      {data && data.total > 0 && (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="hidden sm:block">
            <MessageTable messages={messages} onOpen={setOpenMessage} />
          </div>
          <div className="sm:hidden divide-y divide-border">
            {messages.map((message) => (
              <MessageCard key={message.id} message={message} onOpen={setOpenMessage} />
            ))}
          </div>
          <TablePagination totalCount={data.total} />
        </div>
      )}

      {openMessage && <MessageDetailModal message={openMessage} onClose={() => setOpenMessage(null)} onSendAgain={onSendAgain} />}
    </div>
  );
}
