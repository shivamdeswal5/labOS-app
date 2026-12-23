'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { getProfile } from '@/features/labs/get-profile/get-profile.service';
import { clearSupportSession } from '@/lib/support-session';
import { signIn } from './sign-in.service';

/** Signs in, then opens the dashboard, or onboarding when the account has no lab yet. */
export function useSignIn() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signIn,
    onSuccess: async () => {
      queryClient.clear(); // drop anything cached for a previous account
      clearSupportSession();

      const profile = await getProfile().catch(() => null); // unreachable profile → onboarding re-checks it
      router.push(profile?.labId ? '/' : '/onboarding');
      router.refresh();
    },
  });
}
