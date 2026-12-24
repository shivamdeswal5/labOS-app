'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { WorkSheet } from '@/components/layout/work-sheet';
import { EmptyState, QueryErrorState } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { useListReports } from '@/features/reports/list-reports/use-list-reports';
import { useRBAC } from '@/hooks/use-rbac';
import { useSearchParam } from '@/hooks/use-search-param';
import { useURLState } from '@/hooks/use-url-state';
import { GettingStartedGuide } from './_components/getting-started-guide';
import { TodayHero } from './_components/today-hero';
import { TodayList } from './_components/today-list';
import { TodaySkeleton } from './_components/today-skeleton';
import { TodayToolbar } from './_components/today-toolbar';
import { TABS } from './today.constants';
import { countFigures, groupReports, limitGroups, reportsInTab, searchReports } from './today.formatter';
import type { TodayTab } from './today.interface';

const SHOWN_AT_ONCE = 50;

/** The work of the day, soonest due first. Search, filter and tab live in the URL, so Back returns to the same view. */
export function Today() {
  const { data: reports, dataUpdatedAt, error, refetch, isFetching } = useListReports();
  const { can, currentRole } = useRBAC();
  const { getParam, setParams } = useURLState();
  const [search, setSearch] = useSearchParam();
  const [limit, setLimit] = useState(SHOWN_AT_ONCE);

  if (!reports) {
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

  // The list is asked for again every 30 seconds, so "20 min left" is never far off.
  const now = dataUpdatedAt;
  const tab: TodayTab = TABS.find(({ value }) => value === getParam('show'))?.value ?? 'open';
  const isAbnormalOnly = getParam('abnormal') === 'true';
  const found = searchReports(reports, { search, isAbnormalOnly });
  const shown = reportsInTab(found, tab);
  const isFiltered = search !== '' || isAbnormalOnly;

  const showTab = (next: TodayTab) => {
    setLimit(SHOWN_AT_ONCE);
    setParams({ show: next === 'open' ? null : next });
  };

  return (
    <>
      <TodayHero figures={countFigures(reports, now)} now={now} />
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
        {currentRole === 'OWNER' && <GettingStartedGuide hasReports={reports.length > 0} />}

        {reports.length === 0 ? (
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
              tabs={TABS.map((option) => ({ ...option, count: reportsInTab(found, option.value).length }))}
              tab={tab}
              onTabChange={showTab}
              search={search}
              onSearchChange={setSearch}
              isAbnormalOnly={isAbnormalOnly}
              onAbnormalToggle={() => setParams({ abnormal: isAbnormalOnly ? null : true })}
            />
            <TodayList groups={limitGroups(groupReports(shown, now), limit)} now={now} />

            {shown.length > limit && (
              <div className="py-4 text-center">
                <Button type="button" variant="outline" onClick={() => setLimit(limit + SHOWN_AT_ONCE)}>
                  Show more ({shown.length - limit} left)
                </Button>
              </div>
            )}
            {shown.length === 0 && isFiltered && (
              <EmptyState
                title="No report matches"
                description="Try a phone number, or show every report again."
                action={
                  <>
                    {tab !== 'all' && found.length > 0 && (
                      <Button type="button" onClick={() => showTab('all')}>
                        Show {found.length} under All
                      </Button>
                    )}
                    <Button type="button" variant="outline" onClick={() => setParams({ search: null, abnormal: null, show: null })}>
                      Clear search and filters
                    </Button>
                  </>
                }
              />
            )}
            {shown.length === 0 && !isFiltered && (
              <EmptyState
                title={tab === 'signed' ? 'No report is signed yet' : 'All reports are out'}
                description={tab === 'signed' ? 'A report appears here once it is signed.' : 'Nothing is waiting to be finished.'}
              />
            )}
          </>
        )}
      </WorkSheet>
    </>
  );
}
