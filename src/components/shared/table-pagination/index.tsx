'use client';

import { Suspense } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DEFAULT_PAGE_SIZE } from '@/hooks/use-page-params';
import { useURLState } from '@/hooks/use-url-state';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';

export interface TablePaginationProps {
  totalCount: number;
  pageSizeOptions?: number[];
  className?: string;
  defaultPageSize?: number;
}

function TablePaginationInner({
  totalCount,
  pageSizeOptions = [10, 25, 50, 100],
  defaultPageSize = DEFAULT_PAGE_SIZE,
  className,
}: TablePaginationProps) {
  const { getNumberParam, setParams } = useURLState();

  const page = Math.max(1, getNumberParam('page', 1));
  const limit = Math.max(1, getNumberParam('limit', defaultPageSize));

  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  const safePage = Math.min(page, totalPages);

  const startItem = totalCount === 0 ? 0 : (safePage - 1) * limit + 1;
  const endItem = Math.min(safePage * limit, totalCount);

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    setParams({ page: newPage });
  };

  const handleLimitChange = (newLimit: number) => {
    setParams({ limit: newLimit, page: 1 });
  };

  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-line px-4 py-3 text-muted-foreground', className)}>
      <p>
        <span className="font-semibold text-foreground">
          {startItem}–{endItem}
        </span>{' '}
        of {totalCount}
      </p>
      <div className="flex items-center gap-2">
        <label className="mr-2 hidden items-center gap-2 sm:flex">
          Rows
          <Select value={limit} onChange={(event) => handleLimitChange(Number(event.target.value))} className="w-auto pr-2 pl-3">
            {pageSizeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
        </label>
        <Button type="button" variant="outline" onClick={() => handlePageChange(safePage - 1)} disabled={safePage <= 1} className="pl-3">
          <ChevronLeft className="size-4.5" />
          Back
        </Button>
        <Button type="button" variant="outline" onClick={() => handlePageChange(safePage + 1)} disabled={safePage >= totalPages} className="pr-3">
          Next
          <ChevronRight className="size-4.5" />
        </Button>
      </div>
    </div>
  );
}

/** Pages of a table. The page and its size live in the URL (see `useTablePage`), which needs Suspense when prerendering. */
export function TablePagination(props: TablePaginationProps) {
  return (
    <Suspense>
      <TablePaginationInner {...props} />
    </Suspense>
  );
}
