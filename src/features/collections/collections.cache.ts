import type { QueryClient } from '@tanstack/react-query';
import type { CollectionRequest } from './collections.interface';
import { collectionsQueryKeys } from './collections.query-keys';

/** After a step is saved: the visit on screen is the saved one at once, and the lists are asked for again. */
export function keepSavedVisit(queryClient: QueryClient, visit: CollectionRequest) {
  queryClient.setQueryData(collectionsQueryKeys.detail(visit.id), visit);
  return queryClient.invalidateQueries({ queryKey: collectionsQueryKeys.lists() });
}
