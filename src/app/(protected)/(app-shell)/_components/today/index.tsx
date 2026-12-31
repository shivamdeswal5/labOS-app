'use client';

import Link from 'next/link';
import { Plus } from 'lucide-react';
import { WorkSheet } from '@/components/layout/work-sheet';
import { DoctorToPhone } from '@/components/shared/doctor-to-phone';
import { EmptyState, QueryErrorState, TablePagination } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { useListReports } from '@/features/reports/list-reports/use-list-reports';
import { useNow } from '@/hooks/use-now';
import { usePageParams } from '@/hooks/use-page-params';
import { useRBAC } from '@/hooks/use-rbac';
import { useSearchParam } from '@/hooks/use-search-param';
import { useURLState } from '@/hooks/use-url-state';
import { GettingStartedGuide } from './_components/getting-started-guide';
import { OwnerDay } from './_components/owner-day';
import { TodayHero } from './_components/today-hero';
import { TodayList } from './_components/today-list';
import { TodaySkeleton } from './_components/today-skeleton';
import { TodayToolbar } from './_components/today-toolbar';
import { TABS } from './today.constants';
import { groupReports } from './today.formatter';
import type { TodayTab } from './today.interface';

const PAGE_SIZE = 50;
const PAGE_SIZES = [25, PAGE_SIZE, 100];

/** The work of the day, soonest due first. Search, filter and tab live in the URL, so Back returns to the same view. */
export function Today() {
  const { can, currentRole } = useRBAC();
  const { getParam, setParams } = useURLState();
  const [searchText, setSearchText, search] = useSearchParam();
  const tab = TABS.find(({ value }) => value === getParam('show')) ?? TABS[0];
  const isAbnormalOnly = getParam('abnormal') === 'true';
  const {
    data: page,
    dataUpdatedAt,
    error,
    refetch,
    isFetching,
    isPlaceholderData,
  } = useListReports(
    { search: search.trim() || undefined, status: tab.status, isAbnormalOnly: isAbnormalOnly || undefined },
    usePageParams(PAGE_SIZE),
  );
  // Never earlier than the list, so a report signed a second ago counts as signed today.
  const now = Math.max(useNow(), dataUpdatedAt);

  if (!page) {
    if (!error) return <TodaySkeleton onRetry={refetch} />;
    return (
      <>
        <TodayHero />
        <WorkSheet className="p-4 sm:p-6">
          <QueryErrorState title="Today's reports could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />
        </WorkSheet>
      </>
    );
  }

  const { data: reports, total, countByStatus, doctorsToPhone, summary } = page;
  const foundCount = countByStatus.DRAFT + countByStatus.FINALIZED;
  const isFiltered = search !== '' || isAbnormalOnly;
  const hasReports = isFiltered || foundCount > 0;

  const showTab = (next: TodayTab) => setParams({ show: next === 'open' ? null : next, page: null });

  return (
    <>
      <TodayHero figures={summary} now={now}>
        {can('BILLING:PNL_VIEW') && <OwnerDay />}
        {doctorsToPhone.map((item) => (
          <DoctorToPhone key={item.reportId} item={item} isPatientNamed />
        ))}
      </TodayHero>
      <WorkSheet aria-label="Reports" className="pb-3">
        {error && (
          <QueryErrorState
            title="The list could not be refreshed. You see the last one that loaded."
            error={error}
            onRetry={refetch}
            isRetrying={isFetching}
            className="m-3 sm:m-4"
          />
        )}
        {currentRole === 'OWNER' && !isFiltered && <GettingStartedGuide hasReports={hasReports} />}

        {!hasReports ? (
          <EmptyState
            title="No samples yet"
            description="Register a patient and their tests. The report then waits here until it is signed."
            action={
              can('REPORTS:CREATE') && (
                <Button asChild>
                  <Link href="/reports/new">
                    <Plus className="size-4.5" />
                    New sample
                  </Link>
                </Button>
              )
            }
          />
        ) : (
          <>
            <TodayToolbar
              tabs={TABS.map((option) => ({ ...option, count: option.status ? countByStatus[option.status] : foundCount }))}
              tab={tab.value}
              onTabChange={showTab}
              search={searchText}
              onSearchChange={setSearchText}
              isAbnormalOnly={isAbnormalOnly}
              onAbnormalToggle={() => setParams({ abnormal: isAbnormalOnly ? null : true, page: null })}
            />
            <div aria-busy={isPlaceholderData} className="aria-busy:opacity-50">
              <TodayList groups={groupReports(reports, now)} now={now} areAllShown={total === reports.length} />
            </div>
            {total > PAGE_SIZES[0] && <TablePagination totalCount={total} defaultPageSize={PAGE_SIZE} pageSizeOptions={PAGE_SIZES} className="mt-3" />}

            {total === 0 && isFiltered && (
              <EmptyState
                title="No report matches"
                description="Try a phone number, or show every report again."
                action={
                  <>
                    {tab.status && foundCount > 0 && (
                      <Button type="button" onClick={() => showTab('all')}>
                        Show {foundCount} under All
                      </Button>
                    )}
                    <Button type="button" variant="outline" onClick={() => setParams({ search: null, abnormal: null, show: null, page: null })}>
                      Clear search and filters
                    </Button>
                  </>
                }
              />
            )}
            {total === 0 && !isFiltered && (
              <EmptyState
                title={tab.value === 'signed' ? 'No report is signed yet' : 'All reports are out'}
                description={tab.value === 'signed' ? 'A report appears here once it is signed.' : 'Nothing is waiting to be finished.'}
              />
            )}
          </>
        )}
      </WorkSheet>
    </>
  );
}
