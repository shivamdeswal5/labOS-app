'use client';

import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { QueryErrorState } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useListNotifications } from '@/features/notifications/list-notifications/use-list-notifications';
import { cn } from '@/lib/utils';
import { MessageEntry } from './_components/message-entry';

interface MessageHistoryProps {
  reportId: string;
}

/** Every message about this report, newest first. Loaded only when opened. */
export function MessageHistory({ reportId }: MessageHistoryProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { data, isLoading, error, refetch, isFetching } = useListNotifications({ reportId, limit: 50 }, { enabled: isOpen });

  return (
    <div className="mt-2 border-t border-border pt-1">
      <Button type="button" variant="ghost" onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen} className="-mx-2 px-2 text-primary">
        <ChevronRight className={cn('size-4.5 transition-transform', isOpen && 'rotate-90')} />
        Messages about this report
      </Button>
      {isOpen && (
        <>
          {isLoading && <Skeleton className="my-2 h-16" />}
          {error && <QueryErrorState title="The messages could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />}
          {data?.data.length === 0 && <p className="py-2 text-muted-foreground">No message about this report yet.</p>}
          <ul className="divide-y divide-border">
            {data?.data.map((message) => (
              <MessageEntry key={message.id} message={message} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
