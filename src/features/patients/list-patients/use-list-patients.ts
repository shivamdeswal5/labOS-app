'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { patientsQueryKeys } from '../patients.query-keys';
import { listPatients } from './list-patients.service';

const MIN_SEARCH_LENGTH = 2;

export function useListPatients(search?: string) {
  return useQuery({
    queryKey: patientsQueryKeys.list(search),
    queryFn: () => listPatients(search),
    staleTime: 30 * 1000,
    // While a new search loads, the last result stays on screen.
    placeholderData: keepPreviousData,
  });
}

/** For lookup boxes: asks only once enough is typed, so an empty box never loads every patient. */
export function useSearchPatients(searchTerm: string) {
  const search = searchTerm.trim();
  return useQuery({
    queryKey: patientsQueryKeys.list(search),
    queryFn: () => listPatients(search),
    enabled: search.length >= MIN_SEARCH_LENGTH,
    staleTime: 30 * 1000,
  });
}
