'use client';

import { useMutation } from '@tanstack/react-query';
import { createInviteLink } from './create-invite-link.service';

export function useCreateInviteLink() {
  return useMutation({ mutationFn: createInviteLink });
}
