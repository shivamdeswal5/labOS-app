'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { io } from 'socket.io-client';
import { supabaseBrowser } from '@/config/supabase-browser';
import { billingQueryKeys } from '@/features/billing/billing.query-keys';
import { collectionsQueryKeys } from '@/features/collections/collections.query-keys';
import { RealtimeChannelEnum, type EventMessage, type RealtimeConnectionStatus } from '@/features/realtime/realtime.interface';
import { reportsQueryKeys } from '@/features/reports/reports.query-keys';
import { subscriptionQueryKeys } from '@/features/subscription/subscription.query-keys';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:8080';
const KEPT_EVENTS = 50;

/** What is out of date on screen after each event. */
const STALE_QUERIES: Record<RealtimeChannelEnum, readonly (readonly string[])[]> = {
  [RealtimeChannelEnum.REPORT_CREATED]: [reportsQueryKeys.all],
  [RealtimeChannelEnum.REPORT_FINALIZED]: [reportsQueryKeys.all],
  [RealtimeChannelEnum.REPORT_AMENDED]: [reportsQueryKeys.all],
  [RealtimeChannelEnum.ALERT_CRITICAL_VALUE]: [reportsQueryKeys.all],
  [RealtimeChannelEnum.COLLECTION_CREATED]: [collectionsQueryKeys.all, reportsQueryKeys.dashboardStats()],
  [RealtimeChannelEnum.COLLECTION_ASSIGNED]: [collectionsQueryKeys.all, reportsQueryKeys.dashboardStats()],
  [RealtimeChannelEnum.COLLECTION_STATUS_UPDATED]: [collectionsQueryKeys.all, reportsQueryKeys.dashboardStats()],
  [RealtimeChannelEnum.BILLING_PAYMENT_RECORDED]: [billingQueryKeys.all, reportsQueryKeys.all],
  [RealtimeChannelEnum.SUBSCRIPTION_ACTIVATED]: [subscriptionQueryKeys.all],
  [RealtimeChannelEnum.SUBSCRIPTION_UPDATED]: [subscriptionQueryKeys.all],
  [RealtimeChannelEnum.SUBSCRIPTION_LOCKED]: [subscriptionQueryKeys.all],
};

interface RealtimeContextValue {
  status: RealtimeConnectionStatus;
  /** Newest first. */
  events: EventMessage[];
  unreadCount: number;
  markAllRead: () => void;
  clearEvents: () => void;
}

const RealtimeContext = createContext<RealtimeContextValue | null>(null);

/**
 * Keeps one live connection to the backend while someone works in the app. It wraps the signed-in pages only, so it
 * connects right after signing in and disconnects on signing out.
 */
export function RealtimeProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<RealtimeConnectionStatus>('CONNECTING');
  const [events, setEvents] = useState<EventMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const socket = io(WS_URL, {
      // Asked again on every reconnect: a token lives about an hour, a working day is longer.
      auth: (sendAuth) => {
        void supabaseBrowser.auth
          .getSession()
          .then(({ data }) => sendAuth(data.session ? { token: `Bearer ${data.session.access_token}` } : {}));
      },
      transports: ['websocket', 'polling'],
      reconnectionDelay: 2000,
      reconnectionDelayMax: 30_000,
    });

    socket.on('connect', () => setStatus('CONNECTED'));
    socket.on('disconnect', () => setStatus('DISCONNECTED'));
    socket.on('connect_error', () => setStatus('DISCONNECTED'));
    socket.io.on('reconnect_attempt', () => setStatus('RECONNECTING'));
    // Events sent while the connection was down are lost, so everything on screen may be old.
    socket.io.on('reconnect', () => void queryClient.invalidateQueries());

    for (const event of Object.values(RealtimeChannelEnum)) {
      socket.on(event, (message: EventMessage) => {
        setEvents((previous) => [message, ...previous].slice(0, KEPT_EVENTS));
        setUnreadCount((count) => count + 1);
        for (const queryKey of STALE_QUERIES[event]) void queryClient.invalidateQueries({ queryKey });
      });
    }

    return () => {
      socket.disconnect();
    };
  }, [queryClient]);

  const markAllRead = useCallback(() => setUnreadCount(0), []);
  const clearEvents = useCallback(() => {
    setEvents([]);
    setUnreadCount(0);
  }, []);

  return (
    <RealtimeContext.Provider value={{ status, events, unreadCount, markAllRead, clearEvents }}>{children}</RealtimeContext.Provider>
  );
}

export function useRealtime(): RealtimeContextValue {
  const context = useContext(RealtimeContext);
  if (!context) throw new Error('useRealtime must be used within <RealtimeProvider>');
  return context;
}
