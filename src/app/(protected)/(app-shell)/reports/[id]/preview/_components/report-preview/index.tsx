'use client';

import { useState } from 'react';
import { notFound, useSearchParams } from 'next/navigation';
import { PageHero } from '@/components/layout/page-hero';
import { WorkSheet } from '@/components/layout/work-sheet';
import { QueryErrorState } from '@/components/shared';
import { A4DocumentSheet } from '@/components/shared/a4-document-sheet';
import { isNotFound } from '@/config/api-error';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import type { LabPrintSettings } from '@/features/labs/labs.interface';
import { useGetReport } from '@/features/reports/get-report/use-get-report';
import { groupResults, readResults } from '@/lib/read-results';
import { withPrintDefaults } from '@/lib/stationery';
import { cn } from '@/lib/utils';
import { CriticalCall } from '@/components/shared/critical-call';
import { MessageHistory } from './_components/message-history';
import { MoneyDue } from './_components/money-due';
import { PaperChoice } from './_components/paper-choice';
import { PatientLink } from './_components/patient-link';
import { ReportFoot, ReportSending } from './_components/report-sending';
import { ReportHero } from './_components/report-hero';
import { ResultCards } from './_components/result-cards';
import { SideSection } from '@/components/layout/side-section';
import { ReportPreviewSkeleton } from './report-preview-skeleton';
import { wayBackFrom } from './report-preview.formatter';

/** The finished report: the paper as it prints, and beside it everything still to do with it. On a phone the results come first. */
export function ReportPreview({ reportId }: { reportId: string }) {
  const from = useSearchParams().get('from');
  const reportQuery = useGetReport(reportId);
  const labQuery = useGetLab();
  // Only for this print, until the owner saves them for the lab.
  const [changedSettings, setChangedSettings] = useState<LabPrintSettings | null>(null);
  const [isBlankAreaVisible, setIsBlankAreaVisible] = useState(true);
  /** Phone only: the paper instead of the results. */
  const [isPaperShown, setIsPaperShown] = useState(false);

  if (isNotFound(reportQuery.error)) notFound();
  const { data: report } = reportQuery;
  const { data: lab } = labQuery;

  if (!report) {
    if (!reportQuery.error) return <ReportPreviewSkeleton onRetry={reportQuery.refetch} />;
    return (
      <>
        <PageHero>
          <h1 className="text-[36px] leading-tight font-medium tracking-tight">Report</h1>
        </PageHero>
        <WorkSheet className="p-4 sm:p-6">
          <QueryErrorState title="The report could not be loaded" error={reportQuery.error} onRetry={reportQuery.refetch} isRetrying={reportQuery.isFetching} />
        </WorkSheet>
      </>
    );
  }

  const printSettings = changedSettings ?? withPrintDefaults(lab?.printSettings);
  const results = groupResults(readResults(report));
  const failedQuery = [reportQuery, labQuery].find((query) => query.isError);

  return (
    <>
      <ReportHero
        report={report}
        results={results}
        wayBack={wayBackFrom(from, report)}
        isPaperShown={isPaperShown}
        onPaperToggle={() => {
          setIsPaperShown(!isPaperShown);
          window.scrollTo({ top: 0 });
        }}
      />
      <div className="relative -mt-7 flex flex-1 flex-col gap-3 px-3 pb-4 sm:-mt-15 sm:gap-5 sm:px-6 sm:pb-10 md:grid md:grid-cols-[minmax(0,1fr)_20rem] md:items-start print:m-0 print:block print:p-0">
        <div className={cn('min-w-0 sm:max-md:order-last', !isPaperShown && 'max-sm:hidden print:block')}>
          <A4DocumentSheet
            report={report}
            lab={lab}
            outsourcedTests={report.outsourcedTests}
            printSettings={printSettings}
            isBlankAreaVisible={isBlankAreaVisible}
          />
        </div>

        <aside
          aria-label="Print and send"
          className="flex flex-col gap-3 sm:gap-6 sm:rounded-[20px] sm:bg-card sm:p-5 sm:shadow-sheet md:sticky md:top-21 md:max-h-[calc(100dvh-6.25rem)] md:overflow-y-auto"
        >
          {failedQuery && (
            <QueryErrorState
              title="Not everything could be loaded"
              error={failedQuery.error}
              onRetry={() => failedQuery.refetch()}
              isRetrying={failedQuery.isFetching}
            />
          )}
          <CriticalCall report={report} />
          <MoneyDue report={report} />
          <ReportSending report={report} isPrintable={Boolean(lab)} />
          {!isPaperShown && <ResultCards results={results} />}
          {lab && (
            <PaperChoice
              settings={printSettings}
              isChanged={changedSettings !== null}
              onChange={setChangedSettings}
              onReset={() => setChangedSettings(null)}
              isBlankAreaVisible={isBlankAreaVisible}
              onBlankAreaVisibleChange={setIsBlankAreaVisible}
              className={cn(!isPaperShown && 'max-sm:hidden')}
            />
          )}
          <SideSection>
            <PatientLink report={report} />
            <MessageHistory reportId={report.id} />
          </SideSection>
        </aside>
      </div>
      <ReportFoot report={report} isPrintable={Boolean(lab)} />
    </>
  );
}
