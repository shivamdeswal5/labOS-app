'use client';

import { useQuery } from '@tanstack/react-query';
import { collectionsQueryKeys } from '../collections.query-keys';
import { listCollections } from './list-collections.service';

export const useListCollections = () =>
  useQuery({ queryKey: collectionsQueryKeys.list(), queryFn: listCollections, staleTime: 15 * 1000 });
