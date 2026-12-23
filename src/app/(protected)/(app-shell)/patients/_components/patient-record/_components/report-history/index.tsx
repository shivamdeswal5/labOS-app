'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FileText } from 'lucide-react';
import { SendWhatsAppModal } from '@/components/shared/send-whatsapp-modal';
import { Button } from '@/components/ui/button';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import type { Patient } from '@/features/patients/patients.interface';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { formatDateTime } from '@/lib/formatters';
import { printedParameterOf } from '@/lib/printed-parameter';
import { canSendToPatient, rulesFor } from '@/lib/report-status';
import { cn } from '@/lib/utils';

interface ReportHistoryProps {
  patient: Patient;
  reports: DetailedReport[];
}

const PREVIEWED_VALUES = 3;

export function ReportHistory({ patient, reports }: ReportHistoryProps) {
  const [whatsAppReport, setWhatsAppReport] = useState<DetailedReport | null>(null);

  return (
    <section className="space-y-3 text-xs">
      <h3 className="text-sm font-semibold text-foreground">Past reports ({reports.length})</h3>
      {reports.length === 0 && (
        <p className="p-6 bg-card rounded-lg border border-border text-center text-muted-foreground">No reports yet.</p>
      )}
      {reports.map((report) => {
        // Abnormal results first, so shortening the list never hides one behind a normal result.
        const values = [...(report.values ?? [])].sort((a, b) => Number(b.isOutOfRange ?? false) - Number(a.isOutOfRange ?? false));
        const abnormalCount = values.filter((value) => value.isOutOfRange).length;
        const shownValues = values.slice(0, Math.max(PREVIEWED_VALUES, abnormalCount));

        return (
          <article key={report.id} className="p-3.5 bg-card rounded-lg border border-border shadow-sm space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-bold text-foreground">
                  {report.reportPanels.map((item) => item.panel?.name).filter(Boolean).join(', ') || 'No tests listed'}
                </h4>
                <p className="text-muted-foreground">
                  {formatDateTime(report.createdAt)}
                  {report.refByDoctor && ` · Referred by ${report.refByDoctor.name}`}
                </p>
                <p className="mt-1 space-x-2 font-medium">
                  <span className="text-muted-foreground">{rulesFor(report).label}</span>
                  {abnormalCount > 0 && <span className="text-red-700 dark:text-red-300">{abnormalCount} abnormal</span>}
                </p>
              </div>
              <span className="font-mono font-semibold text-foreground whitespace-nowrap">{report.reportNumber}</span>
            </div>

            {shownValues.length > 0 && (
              <ul className="bg-muted/40 p-2 rounded border border-border/60 space-y-1">
                {shownValues.map((value) => {
                  const parameter = printedParameterOf(report, value);
                  return (
                    <li
                      key={value.parameterId}
                      className={cn('flex justify-between gap-2', value.isOutOfRange ? 'font-bold text-red-700 dark:text-red-400' : 'text-foreground')}
                    >
                      <span>{parameter?.name}</span>
                      <span className="font-mono">
                        {value.value} {parameter?.unit}
                      </span>
                    </li>
                  );
                })}
                {values.length > shownValues.length && (
                  <li className="text-muted-foreground">and {values.length - shownValues.length} more in the report</li>
                )}
              </ul>
            )}

            <div className="flex items-center gap-2">
              <Button asChild size="sm" variant="outline" className="gap-1">
                <Link href={`/reports/${report.id}/preview`}>
                  <FileText className="w-3.5 h-3.5" />
                  Open report
                </Link>
              </Button>
              {canSendToPatient(report) && (
                <Button type="button" size="sm" variant="outline" onClick={() => setWhatsAppReport(report)} className="gap-1">
                  <WhatsAppIcon className="w-3.5 h-3.5" />
                  Send on WhatsApp
                </Button>
              )}
            </div>
          </article>
        );
      })}

      {whatsAppReport && <SendWhatsAppModal onClose={() => setWhatsAppReport(null)} report={{ ...whatsAppReport, patient }} />}
    </section>
  );
}
