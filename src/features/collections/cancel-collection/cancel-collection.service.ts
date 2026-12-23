import { api } from '@/config/api-client';
import type { CollectionRequest } from '../collections.interface';
import type { CancelCollectionRequest } from './cancel-collection.interface';

export const cancelCollection = ({ id, dto }: { id: string; dto: CancelCollectionRequest }): Promise<CollectionRequest> =>
  api.post<CollectionRequest>(`/collections/${id}/cancel`, dto);
