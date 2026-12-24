'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Download, FilePen, Printer } from 'lucide-react';
import { Notice, type NoticeMessage } from '@/components/shared/notice';
import { NotificationStatusBadge } from '@/components/shared/notification-status-badge';
import { ReportStatusBadge } from '@/components/shared/report-status-badge';
import { SendWhatsAppModal } from '@/components/shared/send-whatsapp-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import { useLatestReportNotification } from '@/features/notifications/list-notifications/use-list-notifications';
import { getReportPdf } from '@/features/reports/get-report-pdf/get-report-pdf.service';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { amountDueOf } from '@/lib/amount-due';
import { formatCurrency } from '@/lib/formatters';
import { describeAgeAndSex } from '@/lib/patient-age';
import { canSendToPatient, hasAbnormalResult, rulesFor } from '@/lib/report-status';
import { saveReportPdf } from '@/lib/save-report-pdf';

interface ReportActionsProps {
  report: DetailedReport;
  /** False until everything that belongs on the report is loaded. */
  isPrintable: boolean;
}

export function ReportActions({ report, isPrintable }: ReportActionsProps) {
  const { data: latestMessage } = useLatestReportNotification(report.id);
  const [isSendOpen, setIsSendOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [notice, setNotice] = useState<NoticeMessage | null>(null);

  const { patient, invoice } = report;
  const { isSigned, canEditResults } = rulesFor(report);
  const amountDue = invoice ? amountDueOf(invoice) : 0;

  const downloadPdf = async () => {
    setIsDownloading(true);
    setNotice(null);
    try {
      saveReportPdf(await getReportPdf(report.id), report.reportNumber);
    } catch (error) {
      setNotice({ tone: 'error', text: `The PDF was not downloaded: ${error instanceof Error ? error.message : 'try again.'}` });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-3 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-card border border-border">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold text-foreground">{patient?.name}</span>
          <span className="text-muted-foreground">{describeAgeAndSex(patient)}</span>
          {!isSigned && <ReportStatusBadge status={report.status} />}
          {hasAbnormalResult(report) && <Badge variant="destructive">Abnormal result</Badge>}
          {amountDue > 0 && <Badge variant="outline">Payment due: {formatCurrency(amountDue)}</Badge>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <NotificationStatusBadge status={latestMessage?.status} deliveredAt={latestMessage?.deliveredAt} />
          {canEditResults && (
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <Link href={`/reports/${report.id}/entry`}>
                <FilePen className="w-4 h-4" />
                Edit results
              </Link>
            </Button>
          )}
          <Button type="button" variant="outline" size="sm" onClick={downloadPdf} disabled={isDownloading} className="gap-1.5">
            <Download className="w-4 h-4" />
            {isDownloading ? 'Preparing…' : 'Download PDF'}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsSendOpen(true)}
            disabled={!canSendToPatient(report)}
            className="gap-1.5"
          >
            <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
            WhatsApp
          </Button>
          <Button type="button" size="sm" onClick={() => window.print()} disabled={!isPrintable} className="gap-1.5">
            <Printer className="w-4 h-4" />
            Print
          </Button>
        </div>
      </div>

      <Notice notice={notice} onDismiss={() => setNotice(null)} />

      {isSendOpen && <SendWhatsAppModal report={report} onClose={() => setIsSendOpen(false)} />}
    </div>
  );
}
