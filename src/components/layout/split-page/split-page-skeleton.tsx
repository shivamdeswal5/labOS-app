import { LoadingState } from '@/components/shared/loading-state';
import { Skeleton } from '@/components/ui/skeleton';
import { RecordHero, RecordSheet, SplitList, SplitPage } from '.';

const ROWS = Array.from({ length: 7 }, (_, index) => index);

/** The record's part alone, for when the list is already there. */
export function RecordSkeleton() {
  return (
    <>
      <RecordHero>
        <Skeleton className="h-11 w-72 max-w-full bg-white/10" />
        <Skeleton className="mt-3 w-52 bg-white/10" />
        <Skeleton className="mt-11 h-19 w-56 bg-white/10" />
      </RecordHero>
      <RecordSheet>
        {ROWS.slice(0, 4).map((row) => (
          <Skeleton key={row} className="h-11" />
        ))}
      </RecordSheet>
    </>
  );
}

export function SplitPageSkeleton({ onRetry, isRecordOpen = false }: { onRetry?: () => void; isRecordOpen?: boolean }) {
  return (
    <LoadingState onRetry={onRetry} className="flex flex-1 flex-col *:last:flex *:last:flex-1 *:last:flex-col">
      <SplitPage
        isRecordOpen={isRecordOpen}
        list={
          <SplitList
            label="Loading"
            phoneHead={<Skeleton className="mt-9 h-15 w-56 bg-white/10" />}
            toolbar={<Skeleton className="h-11 rounded-lg" />}
          >
            {ROWS.map((row) => (
              <div key={row} className="space-y-2 px-5.5 py-3">
                <Skeleton className="w-3/5" />
                <Skeleton className="h-3.5 w-4/5" />
              </div>
            ))}
          </SplitList>
        }
        record={<RecordSkeleton />}
      />
    </LoadingState>
  );
}
