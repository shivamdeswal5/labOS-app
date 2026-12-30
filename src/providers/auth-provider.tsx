'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import type { Session, User } from '@supabase/supabase-js';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '@/config/api-error';
import { supabaseBrowser } from '@/config/supabase-browser';
import { profileQuery } from '@/features/labs/get-profile/profile-query';

/** Pages a signed-in account without a lab may stay on; from anywhere else it is sent to onboarding. */
const NO_LAB_NEEDED_PATHS = ['/onboarding', '/login', '/signup', '/auth/', '/v/'];

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextValue>({ user: null, session: null, isLoading: true });

/** True or false when the server is sure; null when it could not be asked, which says nothing about the lab. */
async function hasLab(queryClient: QueryClient, userId: string): Promise<boolean | null> {
  try {
    return Boolean((await queryClient.fetchQuery(profileQuery(userId)))?.labId);
  } catch (error) {
    return error instanceof ApiError && error.statusCode === StatusCodes.FORBIDDEN ? false : null;
  }
}

/** The Supabase session for all client components. The person's name and role come from useGetProfile(). */
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const userId = session?.user.id;

  // Supabase calls this at once with the stored session, then on every sign-in, sign-out and token refresh.
  // Do not call Supabase inside it: that can deadlock.
  useEffect(() => {
    const { data } = supabaseBrowser.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setIsLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Once per account, not on every token refresh: that would throw an owner out of a half-finished onboarding.
  useEffect(() => {
    if (!userId) return;
    let isCurrent = true;
    void hasLab(queryClient, userId).then((labExists) => {
      const { pathname } = window.location;
      if (!isCurrent || labExists === null) return;
      if (labExists && pathname.startsWith('/onboarding')) router.replace('/');
      if (!labExists && !NO_LAB_NEEDED_PATHS.some((path) => pathname.startsWith(path))) router.replace('/onboarding');
    });
    return () => {
      isCurrent = false;
    };
  }, [userId, router, queryClient]);

  return <AuthContext.Provider value={{ user: session?.user ?? null, session, isLoading }}>{children}</AuthContext.Provider>;
}

export const useAuthContext = (): AuthContextValue => useContext(AuthContext);
