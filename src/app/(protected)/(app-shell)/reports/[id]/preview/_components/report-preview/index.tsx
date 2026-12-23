'use client';

import { useState } from 'react';
import { FileCheck, Loader2 } from 'lucide-react';
import { PageHeader, QueryErrorState } from '@/components/shared';
import { A4DocumentSheet } from '@/components/shared/a4-document-sheet';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import type { LabPrintSettings } from '@/features/labs/labs.interface';
import { useListOutsourcedTests } from '@/features/referrals/list-outsourced-tests/use-list-outsourced-tests';
import { useGetReport } from '@/features/reports/get-report/use-get-report';
import { withPrintDefaults } from '@/lib/stationery';
import { MessageHistory } from '../message-history';
import { PatientLinkStatus } from '../patient-link-status';
import { PrintSettingsPanel } from '../print-settings-panel';
import { ReportActions } from '../report-actions';

interface ReportPreviewProps {
  reportId: string;
}

/** The report as it prints, with everything needed to print it or send it to the patient. */
export function ReportPreview({ reportId }: ReportPreviewProps) {
  const reportQuery = useGetReport(reportId);
  const labQuery = useGetLab();
  const outsourcedQuery = useListOutsourcedTests(undefined, reportId);

  // Only for this print, until the owner saves them for the lab.
  const [changedSettings, setChangedSettings] = useState<LabPrintSettings | null>(null);
  const [isBlankAreaVisible, setIsBlankAreaVisible] = useState(true);

  const { data: report } = reportQuery;
  const { data: lab } = labQuery;
  const printSettings = changedSettings ?? withPrintDefaults(lab?.printSettings);
  // Printing before all three parts are here would put an incomplete report on paper.
  const isComplete = Boolean(report && lab && outsourcedQuery.data);
  const failedQuery = [reportQuery, labQuery, outsourcedQuery].find((query) => query.isError);

  return (
    <div className="flex flex-col gap-4 pb-16">
      <div className="print:hidden">
        <PageHeader
          title={report ? `Report ${report.reportNumber}` : 'Report'}
          subtitle="Check it, then print it or send it to the patient"
          icon={<FileCheck className="w-5 h-5" />}
          backHref="/accessions"
          breadcrumbs={[
            { label: 'Samples', href: '/accessions' },
            { label: 'Results', href: `/reports/${reportId}/entry` },
            { label: 'Print and send' },
          ]}
        />
      </div>

      {failedQuery && (
        <QueryErrorState
          title="The report could not be loaded completely"
          error={failedQuery.error}
          onRetry={() => failedQuery.refetch()}
          isRetrying={failedQuery.isFetching}
          className="print:hidden"
        />
      )}

      {!report && !failedQuery && (
        <div className="flex items-center justify-center p-16 gap-3 bg-card rounded-xl border border-border text-sm text-muted-foreground">
          <Loader2 className="w-5 h-5 text-primary animate-spin" />
          Loading the report…
        </div>
      )}

      {report && (
        <>
          <ReportActions report={report} isPrintable={isComplete} />
          <PatientLinkStatus report={report} />
          {lab && (
            <PrintSettingsPanel
              settings={printSettings}
              isChanged={changedSettings !== null}
              onChange={setChangedSettings}
              onReset={() => setChangedSettings(null)}
              isBlankAreaVisible={isBlankAreaVisible}
              onBlankAreaVisibleChange={setIsBlankAreaVisible}
            />
          )}
          <div className="w-full bg-muted/40 py-6 px-2 sm:px-4 flex justify-center rounded-xl border border-border overflow-x-auto print:bg-white print:p-0 print:border-none">
            <A4DocumentSheet
              report={report}
              lab={lab}
              outsourcedTests={outsourcedQuery.data?.filter((test) => test.status !== 'CANCELLED')}
              printSettings={printSettings}
              isBlankAreaVisible={isBlankAreaVisible}
            />
          </div>
          <MessageHistory reportId={report.id} />
        </>
      )}
    </div>
  );
}
