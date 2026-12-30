'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthContext } from '@/providers/auth-provider';
import { profileQuery } from './profile-query';

/** The backend profile is the only source of the user's role; it is never guessed. */
export function useGetProfile() {
  const { user } = useAuthContext();
  return useQuery({ ...profileQuery(user?.id), enabled: Boolean(user) });
}
