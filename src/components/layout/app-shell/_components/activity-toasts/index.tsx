'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
    <div className="fixed inset-x-4 top-16 z-40 flex flex-col gap-2 sm:left-auto sm:w-96 pointer-events-none print:hidden">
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
  // The page someone works on already shows the change; a pop-up would only cover it.
  const isOnThisPage = usePathname() === href?.split('?')[0];
  const isCritical = tone === 'critical';
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isCritical || isPaused) return;
    const timer = setTimeout(() => onClose(traceId), isOnThisPage ? 0 : VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [traceId, isCritical, isPaused, isOnThisPage, onClose]);

  if (isOnThisPage && !isCritical) return null;

  return (
    <div
      role={isCritical ? 'alert' : 'status'}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={cn(
        'pointer-events-auto flex items-start justify-between gap-2 rounded-xl border bg-card p-4 shadow-sheet animate-fade-in',
        isCritical && 'border-critical-line bg-critical-wash',
      )}
    >
      <div>
        <p className={cn('font-semibold', isCritical && 'text-destructive')}>{title}</p>
        {detail && <p className="text-sm text-muted-foreground">{detail}</p>}
        {href && canAccessRoute(href.split('?')[0]) && (
          <Link href={href} onClick={() => onClose(traceId)} className="mt-1 inline-block font-semibold text-primary hover:underline">
            Open
          </Link>
        )}
      </div>
      <button type="button" onClick={() => onClose(traceId)} aria-label="Dismiss" className="p-1 text-muted-foreground hover:text-foreground">
        <X className="size-5" />
      </button>
    </div>
  );
}
