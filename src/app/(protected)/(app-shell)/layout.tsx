import type { ReactNode } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { RealtimeProvider } from '@/providers/realtime-provider';
import { UnsavedResultsProvider } from '@/providers/unsaved-results-provider';

/** Every signed-in page except onboarding renders inside the shell; it stays mounted while navigating. */
export default function AppShellLayout({ children }: { children: ReactNode }) {
  return (
    <RealtimeProvider>
      <UnsavedResultsProvider>
        <AppShell>{children}</AppShell>
      </UnsavedResultsProvider>
    </RealtimeProvider>
  );
}
