'use client';

import { useMutation } from '@tanstack/react-query';
import { sendPasswordReset } from './send-password-reset.service';

export function useSendPasswordReset() {
  return useMutation({ mutationFn: sendPasswordReset });
}
