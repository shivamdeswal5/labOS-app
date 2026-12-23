'use client';

import { useURLState } from './use-url-state';

export const DEFAULT_PAGE_SIZE = 10;

/** The rows of the page chosen in <TablePagination>, which keeps `page` and `limit` in the URL. */
export function useTablePage<TRow>(rows: TRow[]): TRow[] {
  const { getNumberParam } = useURLState();
  const pageSize = Math.max(1, getNumberParam('limit', DEFAULT_PAGE_SIZE));
  const lastPage = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = Math.min(Math.max(1, getNumberParam('page', 1)), lastPage);
  return rows.slice((page - 1) * pageSize, page * pageSize);
}
