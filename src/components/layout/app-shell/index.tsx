'use client';

import { useCallback, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useRealtime } from '@/providers/realtime-provider';
import { CommandPalette } from '../command-palette';
import { Header } from '../header';
import { MobileNav } from '../mobile-nav';
import { Sidebar } from '../sidebar';
import { SupportSessionBanner } from '../support-session-banner';
import { ActivityDrawer } from './_components/activity-drawer';
import { ActivityToasts } from './_components/activity-toasts';
import { GracePeriodBanner } from './_components/grace-period-banner';

interface AppShellProps {
  children: ReactNode;
}

/**
 * Sidebar, header, navigation and banners around every signed-in page. Rendered once by
 * `app/(protected)/(app-shell)/layout.tsx`; each page sizes its own content with `PageContainer`.
 */
export function AppShell({ children }: AppShellProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isActivityOpen, setIsActivityOpen] = useState(false);
  const { unreadCount, markAllRead } = useRealtime();

  // Stable, because the sidebar's keyboard listener depends on it.
  const toggleSidebar = useCallback(() => setIsSidebarCollapsed((isCollapsed) => !isCollapsed), []);

  return (
    // A workspace page (PageContainer variant="workspace") fills the screen and scrolls inside itself.
    <div className="min-h-screen has-data-[page-variant=workspace]:h-screen has-data-[page-variant=workspace]:overflow-hidden bg-background text-foreground flex flex-col">
      <Sidebar isCollapsed={isSidebarCollapsed} onToggleCollapse={toggleSidebar} />
      <Header
        isSidebarCollapsed={isSidebarCollapsed}
        onOpenMobileNav={() => setIsMobileNavOpen(true)}
        onOpenCommandPalette={() => setIsPaletteOpen(true)}
        onOpenActivity={() => {
          markAllRead();
          setIsActivityOpen(true);
        }}
        unreadCount={unreadCount}
      />
      <MobileNav isOpen={isMobileNavOpen} onClose={() => setIsMobileNavOpen(false)} />
      <CommandPalette isOpen={isPaletteOpen} onOpenChange={setIsPaletteOpen} />
      <ActivityDrawer isOpen={isActivityOpen} onClose={() => setIsActivityOpen(false)} />
      <ActivityToasts />

      <main
        className={cn(
          'flex-1 pt-14 pl-0 transition-all duration-200 flex flex-col min-h-screen',
          'has-data-[page-variant=workspace]:h-screen has-data-[page-variant=workspace]:max-h-screen has-data-[page-variant=workspace]:overflow-hidden has-data-[page-variant=workspace]:min-h-0',
          isSidebarCollapsed ? 'md:pl-16' : 'md:pl-60',
        )}
      >
        <SupportSessionBanner />
        <GracePeriodBanner />
        {children}
      </main>
    </div>
  );
}
