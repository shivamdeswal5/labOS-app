'use client';

import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Download, FileQuestion, Loader2, Printer } from 'lucide-react';
import { EmptyState, QueryErrorState } from '@/components/shared';
import { A4DocumentSheet } from '@/components/shared/a4-document-sheet';
import { Button } from '@/components/ui/button';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { isNotFound } from '@/config/api-error';
import { getSharedReportPdf } from '@/features/reports/get-shared-report-pdf/get-shared-report-pdf.service';
import { useGetSharedReport } from '@/features/reports/get-shared-report/use-get-shared-report';
import { saveReportPdf } from '@/lib/save-report-pdf';
import { cn } from '@/lib/utils';
import { SmartSummary } from '../smart-summary';

const TABS = [
  { value: 'report', label: 'Report / रिपोर्ट' },
  { value: 'summary', label: 'Simple summary / सरल रिपोर्ट' },
] as const;

interface SharedReportPageProps {
  token: string;
}

/** What a patient sees behind the link or QR code: the signed report, and an explanation in simple words. */
export function SharedReportPage({ token }: SharedReportPageProps) {
  const { data: report, error, refetch, isFetching } = useGetSharedReport(token);
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]['value']>('report');
  const downloadPdf = useMutation({
    mutationFn: async (reportNumber: string) => saveReportPdf(await getSharedReportPdf(token), reportNumber),
  });

  return (
    <div className="min-h-screen flex flex-col bg-muted text-foreground">
      <header className="sticky top-0 z-40 bg-card border-b border-border print:hidden">
        <div className="max-w-6xl mx-auto px-4 py-2 min-h-16 flex items-center justify-between gap-4">
          <p className="min-w-0 font-bold leading-tight">{report?.lab.name ?? 'Your lab report'}</p>
          {report && (
            <div className="flex gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => downloadPdf.mutate(report.reportNumber)}
                disabled={downloadPdf.isPending}
                className="gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                {downloadPdf.isPending ? 'Downloading…' : 'Download PDF'}
              </Button>
              <Button type="button" size="sm" onClick={() => window.print()} className="hidden gap-1.5 sm:inline-flex">
                <Printer className="w-3.5 h-3.5" />
                Print
              </Button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-2 sm:px-6 py-6 flex flex-col items-center gap-4">
        {downloadPdf.error && (
          <p role="alert" className="text-sm text-destructive print:hidden">
            The PDF was not downloaded: {downloadPdf.error.message}
          </p>
        )}
        {isNotFound(error) && (
          <EmptyState
            icon={FileQuestion}
            title="This link does not open a report"
            description="It may be old or not complete. Ask your lab to send the report again."
          />
        )}
        {error && !isNotFound(error) && <QueryErrorState title="This report cannot be opened" error={error} onRetry={refetch} isRetrying={isFetching} />}
        {!report && !error && (
          <p className="flex items-center gap-2 p-16 text-sm text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin" />
            Loading your report…
          </p>
        )}
        {report && (
          <>
            <SegmentedTabs label="How to read your report" tabs={TABS} value={activeTab} onChange={setActiveTab} className="print:hidden" />
            {/* Kept on the page behind the summary: printing always prints the report itself. */}
            <div className={cn('w-full flex justify-center overflow-x-auto', activeTab !== 'report' && 'hidden print:flex')}>
              <A4DocumentSheet report={report} lab={report.lab} outsourcedTests={report.outsourcedTests} />
            </div>
            {activeTab === 'summary' && (
              <div className="w-full max-w-3xl print:hidden">
                <SmartSummary token={token} report={report} />
              </div>
            )}
          </>
        )}
      </main>
      <footer className="py-4 text-center text-sm text-muted-foreground print:hidden">Made with LabOS</footer>
    </div>
  );
}
