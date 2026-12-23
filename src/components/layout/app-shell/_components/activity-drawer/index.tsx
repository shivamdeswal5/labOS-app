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
      label="Lab activity"
      title={
        <div>
          <h2 className="text-base font-bold text-foreground">Lab activity</h2>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className={cn('w-1.5 h-1.5 rounded-full', status === 'CONNECTED' ? 'bg-emerald-500' : 'bg-amber-500')} />
            {STATUS_TEXT[status]}
          </p>
        </div>
      }
    >
      <div className="p-4 space-y-2.5">
        {events.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">Nothing yet. Signed reports and home collections show up here.</p>
        ) : (
          <>
            <div className="flex justify-end">
              <Button type="button" variant="ghost" size="sm" onClick={clearEvents} className="h-7 text-xs">
                Clear list
              </Button>
            </div>
            <ul className="space-y-2">
              {events.map((event) => {
                const { tone, title, detail, href } = describeEvent(event);
                return (
                  <li
                    key={event.traceId}
                    className={cn('p-3 rounded-lg border text-sm', tone === 'critical' ? 'border-destructive/40 bg-destructive/5' : 'border-border')}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-foreground">{title}</span>
                      <time className="text-xs text-muted-foreground shrink-0">{formatDateTime(event.timestamp)}</time>
                    </div>
                    {detail && <p className="text-xs text-muted-foreground mt-0.5">{detail}</p>}
                    {href && canAccessRoute(href.split('?')[0]) && (
                      <Link href={href} onClick={onClose} className="inline-block mt-1.5 text-xs font-semibold text-primary hover:underline">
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
