'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSettledValue } from '@/hooks/use-settled-value';
import type { PageRequest } from '@/lib/page';
import { patientsQueryKeys } from '../patients.query-keys';
import { listPatients } from './list-patients.service';

const MIN_SEARCH_LENGTH = 2;
const LOOKUP_PAGE = { page: 1, limit: 20 };

export const useListPatients = (search: string, page: PageRequest) =>
  useQuery({
    queryKey: patientsQueryKeys.list(search, page),
    queryFn: () => listPatients(search, page),
    // While a new search loads, the last result stays on screen.
    placeholderData: keepPreviousData,
  });

/** For lookup boxes: asks once typing pauses, and only when enough is typed. */
export function useSearchPatients(searchTerm: string) {
  const typed = searchTerm.trim();
  const search = useSettledValue(typed);
  const query = useQuery({
    queryKey: patientsQueryKeys.list(search, LOOKUP_PAGE),
    queryFn: () => listPatients(search, LOOKUP_PAGE),
    enabled: search.length >= MIN_SEARCH_LENGTH,
  });
  const isWaiting = typed !== search;
  // The patients of the last search are not an answer to the new one.
  return { patients: isWaiting ? undefined : query.data?.data, isSearching: isWaiting || query.isFetching, error: query.error };
}
