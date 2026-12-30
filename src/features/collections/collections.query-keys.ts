import type { PageRequest } from '@/lib/page';
import type { CollectionFilter } from './list-collections/list-collections.interface';

/** Every query key of the collections area. Invalidate through these, never with hand-typed arrays. */
export const collectionsQueryKeys = {
  all: ['collections'] as const,
  lists: () => [...collectionsQueryKeys.all, 'list'] as const,
  list: (filter: CollectionFilter, page: PageRequest) => [...collectionsQueryKeys.lists(), filter, page] as const,
  detail: (id: string | null) => [...collectionsQueryKeys.all, 'detail', id] as const,
};
