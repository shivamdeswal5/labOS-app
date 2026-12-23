'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { setPassword } from './set-password.service';

export function useSetPassword() {
  const router = useRouter();
  return useMutation({
    mutationFn: setPassword,
    onSuccess: () => router.replace('/'),
  });
}
