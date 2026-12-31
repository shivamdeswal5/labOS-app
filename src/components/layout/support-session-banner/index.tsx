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

/** Shown while Pathiq support is signed in as a lab's owner; the cookies are set by /auth/callback. */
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
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-caution-wash px-5 py-2 text-caution sm:px-8 print:hidden"
    >
      <p className="flex items-center gap-2">
        <ShieldAlert className="size-5 shrink-0" />
        <span>
          <strong>Support session.</strong> You are signed in as the owner of {labName || 'this lab'}. Changes you make are real.
        </span>
      </p>
      <Button type="button" variant="outline" size="sm" onClick={handleLeave}>
        <LogOut className="size-4" />
        Leave support session
      </Button>
    </aside>
  );
}
