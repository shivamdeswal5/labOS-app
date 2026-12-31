'use client';

import { FileQuestion } from 'lucide-react';
import { EmptyState, QueryErrorState } from '@/components/shared';
import { LoadingState } from '@/components/shared/loading-state';
import { Skeleton } from '@/components/ui/skeleton';
import { isNotFound } from '@/config/api-error';
import { useGetSharedReport } from '@/features/reports/get-shared-report/use-get-shared-report';
import { PatientReport } from './_components/patient-report';

const COLUMN = 'mx-auto w-full max-w-[640px] px-4';

/** What a patient sees behind the link or QR code. */
export function SharedReportPage({ token }: { token: string }) {
  const { data: report, error, refetch, isFetching } = useGetSharedReport(token);
  if (report) return <PatientReport report={report} />;

  return (
    <div className="min-h-dvh">
      <div className="bg-deep pt-16 pb-16 text-deep-foreground">
        <h1 className={`${COLUMN} text-[34px] leading-[1.15] font-medium tracking-tight`}>Your lab report</h1>
      </div>
      <main className={`${COLUMN} -mt-9`}>
        {!error && (
          <LoadingState onRetry={refetch}>
            <div className="space-y-5 rounded-2xl bg-card p-5 shadow-sheet">
              {['w-1/2', 'w-full', 'w-full', 'w-3/4'].map((width, index) => (
                <Skeleton key={index} className={`h-8 ${width}`} />
              ))}
            </div>
          </LoadingState>
        )}
        {error && (
          <div className="rounded-2xl bg-card p-3 shadow-sheet">
            {isNotFound(error) ? (
              <EmptyState
                icon={FileQuestion}
                title="This link does not open a report"
                description="It may be old or not complete. Ask your lab to send the report again."
              />
            ) : (
              <QueryErrorState title="This report cannot be opened" error={error} onRetry={refetch} isRetrying={isFetching} />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
