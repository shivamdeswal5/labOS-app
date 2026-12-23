'use client';

import { useQuery } from '@tanstack/react-query';
import { labsQueryKeys } from '../labs.query-keys';
import { listMembers } from './list-members.service';

export function useListMembers() {
  return useQuery({
    queryKey: labsQueryKeys.members(),
    queryFn: listMembers,
    staleTime: 5 * 60 * 1000,
  });
}
