'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthContext } from '@/providers/auth-provider';
import { labsQueryKeys } from '../labs.query-keys';
import { getProfile } from './get-profile.service';

/** The backend profile is the only source of the user's role; it is never guessed. */
export function useGetProfile() {
  const { user } = useAuthContext();
  return useQuery({
    queryKey: labsQueryKeys.profile(user?.id),
    queryFn: getProfile,
    enabled: Boolean(user),
    staleTime: 60_000,
  });
}
