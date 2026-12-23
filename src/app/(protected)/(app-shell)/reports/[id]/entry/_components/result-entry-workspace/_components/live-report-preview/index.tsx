'use client';

import Link from 'next/link';
import { Printer } from 'lucide-react';
import { A4DocumentSheet } from '@/components/shared/a4-document-sheet';
import { Button } from '@/components/ui/button';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { rulesFor } from '@/lib/report-status';

interface LiveReportPreviewProps {
  report: DetailedReport;
  /** What is typed right now, by parameter id. */
  results: Record<string, string>;
  remarks: string;
}

/** The report as it will be printed, while results are being typed. */
export function LiveReportPreview({ report, results, remarks }: LiveReportPreviewProps) {
  const { data: lab } = useGetLab();
  const typedReport = {
    ...report,
    remarks,
    values: Object.entries(results).map(([parameterId, value]) => ({ parameterId, value })),
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between min-h-8">
        <h2 className="text-sm font-semibold text-foreground">Live preview</h2>
        {rulesFor(report).isSigned && (
          <Button asChild size="sm" variant="outline" className="h-8 text-xs gap-1.5">
            <Link href={`/reports/${report.id}/preview`}>
              <Printer className="w-3.5 h-3.5" />
              Print or send
            </Link>
          </Button>
        )}
      </div>
      <A4DocumentSheet report={typedReport} lab={lab} />
    </div>
  );
}
