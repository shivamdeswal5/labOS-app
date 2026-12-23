'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { labsQueryKeys } from '../labs.query-keys';
import { updateProfile } from './update-profile.service';

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: labsQueryKeys.profiles() });
      queryClient.invalidateQueries({ queryKey: labsQueryKeys.members() });
    },
  });
}
