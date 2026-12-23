/** Every query key of the collections area. Invalidate through these, never with hand-typed arrays. */
export const collectionsQueryKeys = {
  all: ['collections'] as const,
  list: () => [...collectionsQueryKeys.all, 'list'] as const,
  detail: (id: string | null) => [...collectionsQueryKeys.all, 'detail', id] as const,
};
