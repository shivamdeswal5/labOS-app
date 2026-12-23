'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { describeEvent } from '@/features/realtime/realtime.formatter';
import type { EventMessage } from '@/features/realtime/realtime.interface';
import { useRBAC } from '@/hooks/use-rbac';
import { cn } from '@/lib/utils';
import { useRealtime } from '@/providers/realtime-provider';

const VISIBLE_MS = 6000;
const MAX_VISIBLE = 3;

/** Short pop-ups for new events. They close by themselves, except critical ones, which someone must close. */
export function ActivityToasts() {
  const { events } = useRealtime();
  const [closedIds, setClosedIds] = useState<string[]>([]);
  // Stable, because each toast's timer depends on it: a new function would start the timer again.
  const closeToast = useCallback((traceId: string) => setClosedIds((ids) => [...ids, traceId]), []);
  const visibleEvents = events.filter(({ traceId }) => !closedIds.includes(traceId)).slice(0, MAX_VISIBLE);

  return (
    <div className="fixed top-16 right-4 sm:right-6 z-40 flex flex-col gap-2 max-w-sm w-full pointer-events-none print:hidden">
      {visibleEvents.map((event) => (
        <ActivityToast key={event.traceId} event={event} onClose={closeToast} />
      ))}
    </div>
  );
}

function ActivityToast({ event, onClose }: { event: EventMessage; onClose: (traceId: string) => void }) {
  const { canAccessRoute } = useRBAC();
  const { tone, title, detail, href } = describeEvent(event);
  const { traceId } = event;
  const isCritical = tone === 'critical';
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isCritical || isPaused) return;
    const timer = setTimeout(() => onClose(traceId), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [traceId, isCritical, isPaused, onClose]);

  return (
    <div
      role={isCritical ? 'alert' : 'status'}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={cn(
        'pointer-events-auto p-4 rounded-lg border shadow-lg bg-card flex items-start justify-between gap-2 animate-in slide-in-from-top-2 duration-200',
        isCritical && 'border-destructive ring-2 ring-destructive/20',
        tone === 'success' && 'border-emerald-500/50',
        tone === 'info' && 'border-border',
      )}
    >
      <div>
        <p className={cn('text-sm font-bold', isCritical ? 'text-destructive' : 'text-foreground')}>{title}</p>
        {detail && <p className="text-xs text-muted-foreground mt-0.5">{detail}</p>}
        {href && canAccessRoute(href.split('?')[0]) && (
          <Link href={href} onClick={() => onClose(traceId)} className="inline-block mt-1.5 text-xs font-semibold text-primary hover:underline">
            Open
          </Link>
        )}
      </div>
      <button type="button" onClick={() => onClose(traceId)} aria-label="Dismiss" className="p-1 text-muted-foreground hover:text-foreground">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
