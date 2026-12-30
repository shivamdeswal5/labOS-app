'use client';

import { useQuery } from '@tanstack/react-query';
import { labsQueryKeys } from '../labs.query-keys';
import { listMembers } from './list-members.service';

/** Everyone who works or worked in the lab: a removed person has `removedAt`. For the owner and technicians only. */
export function useListMembers({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: labsQueryKeys.members(),
    queryFn: listMembers,
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}
