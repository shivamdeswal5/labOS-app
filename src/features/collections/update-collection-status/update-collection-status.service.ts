import { api } from '@/config/api-client';
import type { CollectionRequest } from '../collections.interface';
import type { UpdateCollectionStatusRequest } from './update-collection-status.interface';

export const updateCollectionStatus = ({ id, dto }: { id: string; dto: UpdateCollectionStatusRequest }): Promise<CollectionRequest> =>
  api.patch<CollectionRequest>(`/collections/${id}/status`, dto);
