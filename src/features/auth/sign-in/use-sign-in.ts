'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { profileQuery } from '@/features/labs/get-profile/profile-query';
import { clearSupportSession } from '@/lib/support-session';
import { signIn } from './sign-in.service';

/** Signs in, then opens the dashboard, or onboarding when the account has no lab yet. */
export function useSignIn() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signIn,
    // Before signing in: right after it, screens start asking for the new account.
    onMutate: () => queryClient.getQueryCache().clear(), // drop anything cached for a previous account
    onSuccess: async ({ user }) => {
      clearSupportSession();
      const profile = await queryClient.fetchQuery(profileQuery(user.id)).catch(() => null); // unreachable profile → onboarding re-checks it
      router.push(profile?.labId ? '/' : '/onboarding');
      router.refresh();
    },
  });
}
