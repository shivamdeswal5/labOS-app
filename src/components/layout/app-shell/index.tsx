'use client';

import { useState, type ReactNode } from 'react';
import { useRealtime } from '@/providers/realtime-provider';
import { BottomBar } from '../bottom-bar';
import { CommandPalette } from '../command-palette';
import { CutTextTip } from '../cut-text-tip';
import { SupportSessionBanner } from '../support-session-banner';
import { TopBar } from '../top-bar';
import { ActivityDrawer } from './_components/activity-drawer';
import { ActivityToasts } from './_components/activity-toasts';
import { GracePeriodBanner } from './_components/grace-period-banner';
import { UnsavedResultsBanner } from './_components/unsaved-results-banner';

/** The menu, search, activity and banners around every signed-in page. Stays mounted while moving between pages. */
export function AppShell({ children }: { children: ReactNode }) {
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isActivityOpen, setIsActivityOpen] = useState(false);
  const { markAllRead } = useRealtime();

  const openActivity = () => {
    markAllRead();
    setIsActivityOpen(true);
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <SupportSessionBanner />
      <GracePeriodBanner />
      <UnsavedResultsBanner />
      <TopBar onOpenSearch={() => setIsPaletteOpen(true)} onOpenActivity={openActivity} />
      <main className="flex flex-1 flex-col">{children}</main>
      <BottomBar />

      <CommandPalette isOpen={isPaletteOpen} onOpenChange={setIsPaletteOpen} />
      <ActivityDrawer isOpen={isActivityOpen} onClose={() => setIsActivityOpen(false)} />
      <ActivityToasts />
      <CutTextTip />
    </div>
  );
}
