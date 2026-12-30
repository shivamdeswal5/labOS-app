export interface PageRequest {
  /** Starts at 1. */
  page: number;
  limit: number;
}

/** One page of a list, as every list of the backend answers. */
export interface Page<TRow> {
  data: TRow[];
  /** How many there are over all pages. */
  total: number;
}

/** The most the backend gives in one page. */
const MAX_PAGE_SIZE = 500;

/** Every row, for a file or a printed statement. A list on screen asks for one page. */
export async function fetchAllPages<TRow>(fetchPage: (page: PageRequest) => Promise<Page<TRow>>): Promise<TRow[]> {
  const rows: TRow[] = [];
  for (let page = 1; ; page += 1) {
    const { data, total } = await fetchPage({ page, limit: MAX_PAGE_SIZE });
    rows.push(...data);
    if (page * MAX_PAGE_SIZE >= total) return rows;
  }
}
