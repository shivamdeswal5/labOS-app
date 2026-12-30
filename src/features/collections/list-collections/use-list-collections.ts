'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { PageRequest } from '@/lib/page';
import { collectionsQueryKeys } from '../collections.query-keys';
import type { CollectionFilter } from './list-collections.interface';
import { listCollections } from './list-collections.service';

export const useListCollections = (filter: CollectionFilter, page: PageRequest) =>
  useQuery({
    queryKey: collectionsQueryKeys.list(filter, page),
    queryFn: () => listCollections(filter, page),
    placeholderData: keepPreviousData,
  });
