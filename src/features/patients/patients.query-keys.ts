import type { PageRequest } from '@/lib/page';

/** Every query key of the patients area. Invalidate through these, never with hand-typed arrays. */
export const patientsQueryKeys = {
  all: ['patients'] as const,
  lists: () => [...patientsQueryKeys.all, 'list'] as const,
  list: (search: string, page: PageRequest) => [...patientsQueryKeys.lists(), { search, ...page }] as const,
  detail: (patientId: string) => [...patientsQueryKeys.all, 'detail', patientId] as const,
};
