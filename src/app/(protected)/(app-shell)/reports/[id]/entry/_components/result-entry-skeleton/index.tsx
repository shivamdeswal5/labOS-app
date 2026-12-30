import { PageHero } from '@/components/layout/page-hero';
import { LoadingState } from '@/components/shared/loading-state';
import { Skeleton } from '@/components/ui/skeleton';

const ROWS = Array.from({ length: 8 }, (_, row) => row);

export function ResultEntrySkeleton({ onRetry }: { onRetry: () => void }) {
  return (
    <>
      <PageHero className="sm:pt-2">
        <div className="flex gap-3">
          <Skeleton className="h-13 w-24 animate-appear-late bg-white/15" />
          <Skeleton className="hidden h-13 w-56 animate-appear-late bg-white/15 sm:block" />
          <Skeleton className="hidden h-13 w-56 animate-appear-late bg-white/15 md:block" />
        </div>
      </PageHero>
      <LoadingState onRetry={onRetry}>
        <div className="relative -mt-5.5 grid gap-5 px-3 sm:-mt-15 sm:px-6 md:grid-cols-[minmax(0,1fr)_19.5rem]">
          <div className="space-y-4 rounded-2xl bg-card p-4 shadow-sheet sm:rounded-3xl sm:p-7">
            <Skeleton className="h-9 w-64 max-w-full" />
            {ROWS.map((row) => (
              <div key={row} className="grid grid-cols-[1fr_7rem] gap-6 sm:grid-cols-[1fr_7rem_1fr]">
                <Skeleton className="h-11" />
                <Skeleton className="h-11" />
                <Skeleton className="hidden h-11 sm:block" />
              </div>
            ))}
          </div>
          <Skeleton className="hidden h-80 rounded-[20px] md:block" />
        </div>
      </LoadingState>
    </>
  );
}
