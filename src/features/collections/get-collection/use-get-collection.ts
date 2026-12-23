'use client';

import { skipToken, useQuery } from '@tanstack/react-query';
import { collectionsQueryKeys } from '../collections.query-keys';
import { getCollection } from './get-collection.service';

/** Asks nothing while there is no id. */
export const useGetCollection = (id: string | null) =>
  useQuery({ queryKey: collectionsQueryKeys.detail(id), queryFn: id ? () => getCollection(id) : skipToken });
