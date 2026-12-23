import { api } from '@/config/api-client';
import type { CollectionRequest } from '../collections.interface';

export const listCollections = (): Promise<CollectionRequest[]> => api.get<CollectionRequest[]>('/collections');
