'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { clearSupportSession } from '@/lib/support-session';
import { signOut } from './sign-out.service';

export function useSignOut() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      queryClient.clear();
      clearSupportSession();
      router.push('/login');
      router.refresh();
    },
  });
}
