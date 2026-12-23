/** Every query key of the panels area. Invalidate through these, never with hand-typed arrays. */
export const panelsQueryKeys = {
  all: ['panels'] as const,
  list: () => [...panelsQueryKeys.all, 'list'] as const,
  templates: () => [...panelsQueryKeys.all, 'templates'] as const,
};
