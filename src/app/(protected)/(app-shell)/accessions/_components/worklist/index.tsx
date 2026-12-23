'use client';

import { Loader2 } from 'lucide-react';
import { QueryErrorState } from '@/components/shared';
import { useListReports } from '@/features/reports/list-reports/use-list-reports';
import type { DetailedReport, ReportStatus } from '@/features/reports/reports.interface';
import { useSearchParam } from '@/hooks/use-search-param';
import { useTablePage } from '@/hooks/use-table-page';
import { useURLState } from '@/hooks/use-url-state';
import { hasAbnormalResult } from '@/lib/report-status';
import { filterReports, type WorklistFilter } from './filter-reports';
import { AccessionMobileCard } from './_components/accession-mobile-card';
import { AccessionTable } from './_components/accession-table';
import { WorklistToolbar } from './_components/worklist-toolbar';

interface WorklistProps {
  onOpenWhatsApp: (report: DetailedReport) => void;
}

/** Every sample, newest first. Search, filters and page live in the URL, so a view can be reloaded or shared. */
export function Worklist({ onOpenWhatsApp }: WorklistProps) {
  const { data: reports = [], isLoading, error, refetch, isFetching } = useListReports();
  const { getParam, setParams } = useURLState();

  const [search, setSearch] = useSearchParam();
  const status = getParam('status');
  const filter: WorklistFilter = {
    search,
    status: status === 'DRAFT' || status === 'FINALIZED' ? status : 'ALL',
    isAbnormalOnly: getParam('abnormal') === 'true',
  };
  const matchingReports = filterReports(reports, filter);
  const visibleReports = useTablePage(matchingReports);
  const countWithStatus = (wanted: ReportStatus) => reports.filter((report) => report.status === wanted).length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-16 gap-3 bg-card rounded-xl border border-border text-sm text-muted-foreground">
        <Loader2 className="w-5 h-5 text-primary animate-spin" />
        Loading samples…
      </div>
    );
  }
  if (error && reports.length === 0) {
    return <QueryErrorState title="The worklist could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />;
  }

  return (
    <div className="space-y-4">
      <WorklistToolbar
        filter={filter}
        counts={{
          all: reports.length,
          draft: countWithStatus('DRAFT'),
          signed: countWithStatus('FINALIZED'),
          abnormal: reports.filter(hasAbnormalResult).length,
        }}
        onSearchChange={setSearch}
        onStatusChange={(next) => setParams({ status: next === 'ALL' ? null : next, page: null })}
        onAbnormalToggle={() => setParams({ abnormal: filter.isAbnormalOnly ? null : true, page: null })}
        onReset={() => setParams({ search: null, status: null, abnormal: null, page: null })}
      />
      <div className="hidden sm:block">
        <AccessionTable
          reports={visibleReports}
          totalCount={matchingReports.length}
          hasAnyReports={reports.length > 0}
          onOpenWhatsApp={onOpenWhatsApp}
        />
      </div>
      <div className="sm:hidden flex flex-col gap-3">
        {matchingReports.length === 0 && (
          <p className="p-8 bg-card rounded-xl border border-border text-center text-xs text-muted-foreground">No samples to show.</p>
        )}
        {matchingReports.map((report) => (
          <AccessionMobileCard key={report.id} report={report} onOpenWhatsApp={onOpenWhatsApp} />
        ))}
      </div>
    </div>
  );
}
