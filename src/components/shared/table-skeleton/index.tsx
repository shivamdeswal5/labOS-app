import { Skeleton } from '@/components/ui/skeleton';
import { LoadingState } from '../loading-state';

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
}

/** A table while it loads: a name with a line under it, then the other columns. */
export function TableSkeleton({ rows = 5, columns = 4 }: TableSkeletonProps) {
  return (
    <LoadingState>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex min-h-17 items-center gap-6 border-t border-line px-4 first:border-t-0">
          <div className="flex-1 space-y-2">
            <Skeleton className="w-2/5" />
            <Skeleton className="h-3 w-1/4" />
          </div>
          {Array.from({ length: columns - 1 }, (_, column) => (
            <Skeleton key={column} className="w-20" />
          ))}
        </div>
      ))}
    </LoadingState>
  );
}
