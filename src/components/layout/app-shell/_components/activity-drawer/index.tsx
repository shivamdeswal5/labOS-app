'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { describeEvent } from '@/features/realtime/realtime.formatter';
import type { RealtimeConnectionStatus } from '@/features/realtime/realtime.interface';
import { useRBAC } from '@/hooks/use-rbac';
import { formatDateTime } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { useRealtime } from '@/providers/realtime-provider';

interface ActivityDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const STATUS_TEXT: Record<RealtimeConnectionStatus, string> = {
  CONNECTED: 'Live',
  CONNECTING: 'Connecting…',
  RECONNECTING: 'Reconnecting…',
  DISCONNECTED: 'Not live. Pages still refresh on their own, only slower.',
};

/** What happened in the lab since this tab was opened. */
export function ActivityDrawer({ isOpen, onClose }: ActivityDrawerProps) {
  const { status, events, clearEvents } = useRealtime();
  const { canAccessRoute } = useRBAC();

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Lab activity"
      description={
        <span className="flex items-center gap-2">
          <span className={cn('size-2 rounded-full', status === 'CONNECTED' ? 'bg-signed' : 'bg-input')} />
          {STATUS_TEXT[status]}
        </span>
      }
    >
      <div className="space-y-3">
        {events.length === 0 ? (
          <p className="py-16 text-center text-muted-foreground">Nothing yet. Signed reports and home visits show up here.</p>
        ) : (
          <>
            <div className="flex justify-end">
              <Button type="button" variant="ghost" size="sm" onClick={clearEvents}>
                Clear list
              </Button>
            </div>
            <ul className="space-y-2">
              {events.map((event) => {
                const { tone, title, detail, href } = describeEvent(event);
                return (
                  <li
                    key={event.traceId}
                    className={cn('rounded-xl border p-3.5', tone === 'critical' && 'border-critical-line bg-critical-wash')}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold">{title}</span>
                      <time className="shrink-0 text-sm text-muted-foreground">{formatDateTime(event.timestamp)}</time>
                    </div>
                    {detail && <p className="text-sm text-muted-foreground">{detail}</p>}
                    {href && canAccessRoute(href.split('?')[0]) && (
                      <Link href={href} onClick={onClose} className="mt-1 inline-block font-semibold text-primary hover:underline">
                        Open
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </Drawer>
  );
}
