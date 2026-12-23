import { api } from '@/config/api-client';
import type { CollectionRequest } from '../collections.interface';

export const getCollection = (id: string): Promise<CollectionRequest> => api.get<CollectionRequest>(`/collections/${id}`);
