import { api } from '@/config/api-client';
import type { CollectionRequest } from '../collections.interface';
import type { CreateCollectionRequest } from './create-collection.interface';

export const createCollection = (request: CreateCollectionRequest): Promise<CollectionRequest> =>
  api.post<CollectionRequest>('/collections', request);
