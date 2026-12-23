/** Every query key of the labs area. Invalidate through these, never with hand-typed arrays. */
export const labsQueryKeys = {
  all: ['labs'] as const,
  currentLab: () => [...labsQueryKeys.all, 'current'] as const,
  /** Prefix: invalidating it refreshes the profile of whoever is signed in. */
  profiles: () => [...labsQueryKeys.all, 'me'] as const,
  profile: (userId: string | undefined) => [...labsQueryKeys.profiles(), userId] as const,
  members: () => [...labsQueryKeys.all, 'members'] as const,
};
