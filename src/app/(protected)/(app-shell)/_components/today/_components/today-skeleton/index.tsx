import { PageHero } from '@/components/layout/page-hero';
import { WorkSheet } from '@/components/layout/work-sheet';
import { LoadingState } from '@/components/shared/loading-state';
import { Skeleton } from '@/components/ui/skeleton';

const ROWS = 7;

/** Today while it loads: the same places as the real page, so nothing jumps. */
export function TodaySkeleton({ onRetry }: { onRetry?: () => void }) {
  return (
    <>
      <PageHero>
        <Skeleton className="hidden h-3.5 w-48 bg-white/15 animate-appear-late sm:block" />
        <Skeleton className="h-16 w-52 rounded-xl bg-white/15 animate-appear-late sm:mt-3 sm:h-21 sm:w-80" />
      </PageHero>
      <WorkSheet>
        <LoadingState onRetry={onRetry}>
          <div className="p-3 sm:px-6 sm:py-4">
            <Skeleton className="h-12 rounded-lg sm:h-11" />
          </div>
          {Array.from({ length: ROWS }, (_, row) => (
            <div key={row} className="flex min-h-17 items-center gap-6 px-5 sm:px-7">
              <div className="flex-1 space-y-2">
                <Skeleton className="w-3/5" />
                <Skeleton className="h-3 w-2/5" />
              </div>
              <div className="hidden flex-1 space-y-2 md:block">
                <Skeleton className="w-1/2" />
                <Skeleton className="h-3 w-1/3" />
              </div>
              <Skeleton className="w-20" />
              <Skeleton className="hidden w-28 md:block" />
            </div>
          ))}
        </LoadingState>
      </WorkSheet>
    </>
  );
}
