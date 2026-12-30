import { PageHero } from '@/components/layout/page-hero';
import { LoadingState } from '@/components/shared/loading-state';
import { Skeleton } from '@/components/ui/skeleton';

/** The rows of the list, while it loads. */
export function MoneyListSkeleton() {
  return (
    <div className="space-y-6 px-5 py-4 sm:px-7">
      {[0, 1, 2, 3, 4].map((row) => (
        <div key={row} className="flex justify-between gap-6">
          <div className="flex-1 space-y-2">
            <Skeleton className="w-2/5" />
            <Skeleton className="h-3.5 w-3/5" />
          </div>
          <Skeleton className="w-20" />
        </div>
      ))}
    </div>
  );
}

export function BillingSkeleton({ onRetry }: { onRetry?: () => void }) {
  return (
    <LoadingState onRetry={onRetry} className="flex flex-1 flex-col">
      <PageHero>
        <Skeleton className="h-11 w-52 bg-white/10" />
        <Skeleton className="mt-4 h-11 w-64 max-w-full bg-white/10 sm:h-20" />
        <Skeleton className="mt-4 w-72 max-w-full bg-white/10" />
      </PageHero>
      <div className="relative -mt-5.5 flex-1 rounded-t-3xl bg-card pt-4 sm:mx-6 sm:-mt-15 sm:rounded-3xl">
        <MoneyListSkeleton />
      </div>
    </LoadingState>
  );
}
