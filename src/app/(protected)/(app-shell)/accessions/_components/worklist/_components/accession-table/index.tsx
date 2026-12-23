'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FilePlus2, FlaskConical } from 'lucide-react';
import { EmptyState, TablePagination } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { getReportPdf } from '@/features/reports/get-report-pdf/get-report-pdf.service';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { saveReportPdf } from '@/lib/save-report-pdf';
import { AccessionRow } from './_components/accession-row';

interface AccessionTableProps {
  /** The rows of the current page. */
  reports: DetailedReport[];
  /** Rows on all pages. */
  totalCount: number;
  /** False only when the lab has no samples yet; otherwise an empty table means the filters match nothing. */
  hasAnyReports: boolean;
  onOpenWhatsApp: (report: DetailedReport) => void;
}

export function AccessionTable({ reports, totalCount, hasAnyReports, onOpenWhatsApp }: AccessionTableProps) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const handleDownloadPdf = async (report: DetailedReport) => {
    setDownloadingId(report.id);
    setDownloadError(null);
    try {
      saveReportPdf(await getReportPdf(report.id), report.reportNumber);
    } catch (error) {
      setDownloadError(`${report.reportNumber}: ${error instanceof Error ? error.message : 'please try again.'}`);
    } finally {
      setDownloadingId(null);
    }
  };

  if (hasAnyReports && totalCount === 0) {
    return <EmptyState icon={FlaskConical} title="No samples match" description="Change the search or reset the filters." />;
  }
  if (totalCount === 0) {
    return (
      <EmptyState
        icon={FlaskConical}
        title="No samples yet"
        description="Register a patient’s sample to start."
        action={
          <Button asChild size="sm" className="gap-1.5 text-xs font-semibold">
            <Link href="/reports/new">
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Register First Sample</span>
            </Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="w-full bg-card rounded-xl border border-border shadow-sm overflow-hidden">
      {downloadError && (
        <p role="alert" className="p-3 text-sm text-destructive border-b border-border">
          The PDF was not downloaded. {downloadError}
        </p>
      )}
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-muted/60 text-muted-foreground font-mono text-[11px] uppercase tracking-wider border-b border-border">
              <th className="py-3 px-4">Sample</th>
              <th className="py-3 px-4">Patient</th>
              <th className="py-3 px-4">Tests</th>
              <th className="py-3 px-4">Referred by</th>
              <th className="py-3 px-4">Registered</th>
              <th className="py-3 px-4">Results</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-xs">
            {reports.map((report) => (
              <AccessionRow
                key={report.id}
                report={report}
                isDownloading={downloadingId === report.id}
                onDownloadPdf={handleDownloadPdf}
                onOpenWhatsApp={onOpenWhatsApp}
              />
            ))}
          </tbody>
        </table>
      </div>
      <TablePagination totalCount={totalCount} />
    </div>
  );
}
