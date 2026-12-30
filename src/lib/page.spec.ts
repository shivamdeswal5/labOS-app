import { expect, it, vi } from 'vitest';
import { fetchAllPages } from './page';

it('fetchAllPages asks until every row is here, and not once more', async () => {
  const all = Array.from({ length: 1000 }, (_, index) => index);
  const fetchPage = vi.fn(async ({ page, limit }: { page: number; limit: number }) => ({
    data: all.slice((page - 1) * limit, page * limit),
    total: all.length,
  }));
  expect(await fetchAllPages(fetchPage)).toEqual(all);
  expect(fetchPage).toHaveBeenCalledTimes(2);
});
