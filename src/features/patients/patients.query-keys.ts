/** Every query key of the patients area. Invalidate through these, never with hand-typed arrays. */
export const patientsQueryKeys = {
  all: ['patients'] as const,
  list: (search?: string) => [...patientsQueryKeys.all, 'list', { search }] as const,
  detail: (patientId: string) => [...patientsQueryKeys.all, 'detail', patientId] as const,
};
