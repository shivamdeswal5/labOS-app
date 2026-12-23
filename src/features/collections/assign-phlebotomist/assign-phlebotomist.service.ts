import { api } from '@/config/api-client';
import type { CollectionRequest } from '../collections.interface';
import type { AssignPhlebotomistRequest } from './assign-phlebotomist.interface';

export const assignPhlebotomist = ({ id, dto }: { id: string; dto: AssignPhlebotomistRequest }): Promise<CollectionRequest> =>
  api.patch<CollectionRequest>(`/collections/${id}/assign`, dto);
