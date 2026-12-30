'use client';

import type { PageRequest } from '@/lib/page';
import { useURLState } from './use-url-state';

const LARGEST_PAGE = 100;

export const DEFAULT_PAGE_SIZE = 10;

/** The page chosen in <TablePagination>, for a list the backend sends page by page. */
export function usePageParams(defaultLimit = DEFAULT_PAGE_SIZE): PageRequest {
  const { getNumberParam } = useURLState();
  // The address can be typed by hand, and the backend refuses a page it cannot read.
  return {
    page: Math.max(1, Math.trunc(getNumberParam('page', 1))),
    limit: Math.min(LARGEST_PAGE, Math.max(1, Math.trunc(getNumberParam('limit', defaultLimit)))),
  };
}
