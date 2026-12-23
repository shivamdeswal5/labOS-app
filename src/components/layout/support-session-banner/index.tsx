'use client';

import { useSyncExternalStore } from 'react';
import { LogOut, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabaseBrowser } from '@/config/supabase-browser';
import { clearSupportSession, SUPPORT_LAB_NAME_COOKIE, SUPPORT_SESSION_COOKIE } from '@/lib/support-session';

const ADMIN_URL = process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3001';
const subscribeToNothing = () => () => {};

function readCookie(name: string): string | null {
  const match = document.cookie.split('; ').find((cookie) => cookie.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

/** Shown while LabOS support is signed in as a lab's owner; the cookies are set by /auth/callback. */
export function SupportSessionBanner() {
  const isSupportSession = useSyncExternalStore(subscribeToNothing, () => readCookie(SUPPORT_SESSION_COOKIE) === 'true', () => false);
  const labName = useSyncExternalStore(subscribeToNothing, () => readCookie(SUPPORT_LAB_NAME_COOKIE), () => null);

  if (!isSupportSession) return null;

  const handleLeave = async () => {
    // Sign out first: if it fails, the banner must stay, because the lab's account is still open.
    const { error } = await supabaseBrowser.auth.signOut();
    if (error) {
      window.location.reload();
      return;
    }
    clearSupportSession();
    window.location.href = ADMIN_URL;
  };

  return (
    <aside
      aria-label="Support session"
      className="bg-amber-500 text-amber-950 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm print:hidden"
    >
      <p className="flex items-center gap-2">
        <ShieldAlert className="w-4 h-4 shrink-0" />
        <span>
          <strong>Support session.</strong> You are signed in as the owner of {labName || 'this lab'}. Changes you make are real.
        </span>
      </p>
      <Button type="button" size="sm" onClick={handleLeave} className="h-7 text-xs gap-1.5 bg-amber-950 text-white hover:bg-amber-900">
        <LogOut className="w-3.5 h-3.5" />
        Leave support session
      </Button>
    </aside>
  );
}
