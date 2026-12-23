'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { QueryErrorState } from '@/components/shared';
import { useListNotifications } from '@/features/notifications/list-notifications/use-list-notifications';
import { MessageEntry } from './_components/message-entry';

interface MessageHistoryProps {
  reportId: string;
}

/** Every message about this report, newest first. Loaded only when opened. */
export function MessageHistory({ reportId }: MessageHistoryProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { data, isLoading, error, refetch, isFetching } = useListNotifications({ reportId, limit: 50 }, { enabled: isOpen });
  const Chevron = isOpen ? ChevronUp : ChevronDown;

  return (
    <section className="rounded-xl border border-border bg-card print:hidden">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-foreground"
      >
        Message history
        <Chevron className="w-4 h-4 text-muted-foreground" />
      </button>

      {isOpen && (
        <div className="border-t border-border px-4 py-2">
          {isLoading && (
            <p className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading messages…
            </p>
          )}
          {error && (
            <QueryErrorState title="The messages could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />
          )}
          {data?.data.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">No message about this report yet.</p>
          )}
          <ul className="divide-y divide-border">
            {data?.data.map((message) => (
              <MessageEntry key={message.id} message={message} />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
