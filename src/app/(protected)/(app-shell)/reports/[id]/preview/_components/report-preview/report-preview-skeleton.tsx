import { PageHero } from '@/components/layout/page-hero';
import { LoadingState } from '@/components/shared/loading-state';
import { Skeleton } from '@/components/ui/skeleton';

/** The report while it loads: the paper and the panel beside it, so nothing jumps. */
export function ReportPreviewSkeleton({ onRetry }: { onRetry?: () => void }) {
  return (
    <>
      <PageHero>
        <Skeleton className="h-4 w-16 animate-appear-late bg-white/15" />
        <Skeleton className="mt-4 h-10 w-72 max-w-full animate-appear-late bg-white/15" />
        <Skeleton className="mt-3 h-4 w-56 animate-appear-late bg-white/15" />
      </PageHero>
      <LoadingState onRetry={onRetry}>
        <div className="relative -mt-5.5 grid gap-5 px-3 sm:-mt-15 sm:px-6 md:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="mx-auto w-full max-w-205 space-y-4 rounded-2xl bg-card p-5 shadow-sheet sm:rounded-sm sm:p-10">
            <Skeleton className="h-8 w-1/2" />
            {Array.from({ length: 10 }, (_, row) => (
              <Skeleton key={row} className="h-6" />
            ))}
          </div>
          <div className="hidden space-y-4 self-start rounded-[20px] bg-card p-5 shadow-sheet md:block">
            <Skeleton className="h-7 w-1/2" />
            <Skeleton className="h-11" />
            <Skeleton className="h-11" />
            <Skeleton className="h-11" />
          </div>
        </div>
      </LoadingState>
    </>
  );
}
