'use client';

import { useQuery } from '@tanstack/react-query';
import { labsQueryKeys } from '../labs.query-keys';
import { getLab } from './get-lab.service';

/** The signed-in user's lab. Errors stay errors: screens show them, nothing falls back to placeholder data. */
export function useGetLab() {
  return useQuery({
    queryKey: labsQueryKeys.currentLab(),
    queryFn: getLab,
    staleTime: 5 * 60 * 1000,
  });
}
