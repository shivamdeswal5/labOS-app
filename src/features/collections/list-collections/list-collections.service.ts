import { api } from '@/config/api-client';
import type { PageRequest } from '@/lib/page';
import type { CollectionFilter, CollectionListPage } from './list-collections.interface';

export const listCollections = (filter: CollectionFilter, page: PageRequest): Promise<CollectionListPage> =>
  api.get<CollectionListPage>('/collections', { params: { ...filter, ...page } });
