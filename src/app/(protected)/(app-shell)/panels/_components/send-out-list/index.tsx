import type { ReactNode } from 'react';
import Link from 'next/link';
import { ListHeading, ListRow, SplitList } from '@/components/layout/split-page';
import { QueryErrorState } from '@/components/shared';
import { CutText } from '@/components/shared/cut-text';
import { ExportCsvButton } from '@/components/shared/export-csv-button';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { OutsourcedTestFilter } from '@/features/referrals/list-outsourced-tests/list-outsourced-tests.interface';
import type { useListOutsourcedTests } from '@/features/referrals/list-outsourced-tests/use-list-outsourced-tests';
import { useRBAC } from '@/hooks/use-rbac';
import { cn } from '@/lib/utils';
import { daysAway, SEND_OUT_GROUPS } from '../../send-outs.formatter';
import { exportSendOuts } from './export-send-outs';

interface SendOutListProps {
  query: ReturnType<typeof useListOutsourcedTests>;
  filter: OutsourcedTestFilter;
  now: number;
  toolbar: ReactNode;
  selectedId?: string;
  onOpen: (sendOutId: string) => void;
  onShowMore: () => void;
}

const describeDays = (days: number | null) => {
  if (days === null) return '';
  return days === 0 ? 'today' : `${days} ${days === 1 ? 'day' : 'days'}`;
};

/** Samples that another lab tests for this one. */
export function SendOutList({ query, filter, now, toolbar, selectedId, onOpen, onShowMore }: SendOutListProps) {
  const { can } = useRBAC();
  const { data: page, error, refetch, isFetching, isPlaceholderData } = query;
  const openCount = page ? page.countByStatus.PENDING + page.countByStatus.SENT : 0;

  return (
    <SplitList
      label="Tests sent out"
      phoneHead={
        <h1 className="flex min-h-12 items-baseline gap-2.5">
          <span className="text-[44px] leading-none font-medium tracking-[-0.045em]">{openCount}</span>
          <span className="text-xl font-medium tracking-tight">not back yet</span>
        </h1>
      }
      toolbar={toolbar}
    >
      {error && !page && (
        <div className="p-4">
          <QueryErrorState title="The tests sent out could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />
        </div>
      )}
      {!page && !error && (
        <div role="status" aria-label="Loading the tests sent out" className="space-y-6 px-5.5 py-4">
          {[0, 1, 2].map((row) => (
            <Skeleton key={row} className="h-9" />
          ))}
        </div>
      )}
      {page && (
        <div aria-busy={isPlaceholderData} className="aria-busy:opacity-50">
          {SEND_OUT_GROUPS.map(({ status, title }) => {
            const tests = page.data.filter((test) => test.status === status);
            if (tests.length === 0) return null;
            return (
              <section key={status} className="pb-2">
                <ListHeading className={cn(status === 'PENDING' && 'text-caution')}>{title}</ListHeading>
                {tests.map((test) => (
                  <ListRow key={test.id} isCurrent={test.id === selectedId} onOpen={() => onOpen(test.id)} className="flex items-center gap-4">
                    <span className="min-w-0 flex-1">
                      <span className="block text-base leading-snug font-semibold wrap-anywhere">{test.patientName}</span>
                      <CutText className="text-sm text-muted-foreground">{test.testName}</CutText>
                    </span>
                    <span className="whitespace-nowrap">{status === 'SENT' && describeDays(daysAway(test, now))}</span>
                  </ListRow>
                ))}
              </section>
            );
          })}
          {page.total === 0 && <p className="px-5 py-8 text-center font-semibold">{filter.search ? 'Nothing found' : 'No test was sent out yet'}</p>}
          <div className="flex flex-wrap gap-2.5 px-4 py-3">
            {page.data.length < page.total && (
              <Button type="button" variant="outline" onClick={onShowMore} disabled={isFetching}>
                Show more
              </Button>
            )}
            {can('REFERRALS:DISPATCH_OUTSOURCED') && (
              <Button asChild variant="outline">
                <Link href="/panels?show=sent&new=sent">Send a test out</Link>
              </Button>
            )}
            {page.total > 0 && <ExportCsvButton onExport={() => exportSendOuts(filter)} />}
          </div>
        </div>
      )}
    </SplitList>
  );
}
