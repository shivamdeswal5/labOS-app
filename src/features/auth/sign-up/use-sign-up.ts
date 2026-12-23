'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { signUp } from './sign-up.service';

/** Signs up, then opens onboarding (keeping ?plan=… from the marketing site). With email confirmation the form shows a notice instead. */
export function useSignUp() {
  const router = useRouter();

  return useMutation({
    mutationFn: signUp,
    onSuccess: ({ requiresEmailConfirmation }) => {
      if (requiresEmailConfirmation) return;
      router.push(`/onboarding${window.location.search}`);
      router.refresh();
    },
  });
}
