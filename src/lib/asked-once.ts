import type { Query } from '@tanstack/react-query';

/**
 * For `enabled`. While results are typed every field is saved, and each save marks the lists as old. A screen that only
 * shows a list beside the work asks for it once when it opens, not after every field.
 */
export const askedOnceSince =
  (openedAt: number | undefined) =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the query's own types do not matter here
  ({ state }: Query<any, any, any, any>): boolean =>
    openedAt === undefined || state.dataUpdatedAt < openedAt;
