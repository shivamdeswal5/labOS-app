import Link from 'next/link';
import { Download, Eye, FileEdit } from 'lucide-react';
import { EllipsisCell } from '@/components/shared';
import { ReportStatusBadge } from '@/components/shared/report-status-badge';
import { Button } from '@/components/ui/button';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { formatDateTime, formatRelativeTime } from '@/lib/formatters';
import { describeAgeAndSex } from '@/lib/patient-age';
import { canSendToPatient, hasAbnormalResult, rulesFor } from '@/lib/report-status';
import { describeSpecimens } from '@/lib/specimen-label';
import { cn } from '@/lib/utils';
import { AbnormalTag } from '../../../abnormal-tag';
import { PaymentTag } from '../../../payment-tag';
import { listTestNames } from '../../../../list-test-names';

interface AccessionRowProps {
  report: DetailedReport;
  isDownloading: boolean;
  onDownloadPdf: (report: DetailedReport) => void;
  onOpenWhatsApp: (report: DetailedReport) => void;
}

export function AccessionRow({ report, isDownloading, onDownloadPdf, onOpenWhatsApp }: AccessionRowProps) {
  const patient = report.patient;
  const { isSigned, nextStep } = rulesFor(report);
  const isAbnormal = hasAbnormalResult(report);
  const testNames = listTestNames(report);
  const specimenType = describeSpecimens(report.reportPanels);

  return (
    <tr
      className={cn('hover:bg-muted/30 transition-colors group', isAbnormal && 'border-l-4 border-l-destructive bg-destructive/[0.03]')}
    >
      <td className="py-3 px-4 whitespace-nowrap">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs font-bold text-foreground bg-muted px-2 py-0.5 rounded border border-border w-fit">
            {report.reportNumber}
          </span>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
            <ReportStatusBadge status={report.status} />
            <PaymentTag invoice={report.invoice} />
          </div>
        </div>
      </td>
      <td className="py-3 px-4 min-w-[180px]">
        <div className="flex flex-col">
          <EllipsisCell
            value={patient?.name || 'Patient name missing'}
            className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors"
          />
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground mt-0.5">
            <span>{describeAgeAndSex(patient)}</span>
            <span>•</span>
            <span>{patient?.patientNumber || '—'}</span>
          </div>
          <span className="font-mono text-[10px] text-muted-foreground">
            {patient?.phone || 'No phone recorded'}
          </span>
        </div>
      </td>
      <td className="py-3 px-4 min-w-[200px]">
        <div className="flex flex-col">
          <EllipsisCell
            value={testNames}
            className="font-medium text-foreground max-w-xs"
          />
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mt-0.5">
            <span className="bg-primary/10 text-primary px-1.5 py-0.5 rounded font-mono">
              {report.reportPanels?.[0]?.panel?.category ?? '—'}
            </span>
            <span className="truncate">{specimenType}</span>
          </div>
        </div>
      </td>
      <td className="py-3 px-4 whitespace-nowrap text-muted-foreground">
        <div className="flex flex-col">
          <EllipsisCell
            value={report.refByDoctor?.name || 'Direct Walk-in'}
            className="font-medium text-foreground"
          />
          <span className="text-[11px] text-muted-foreground">
            {report.refByDoctor?.clinic || 'Self / Patient'}
          </span>
        </div>
      </td>
      <td className="py-3 px-4 whitespace-nowrap text-muted-foreground font-mono text-[11px]">
        <div>{formatDateTime(report.createdAt)}</div>
        <div className="text-[10px] text-muted-foreground/80">{formatRelativeTime(report.createdAt)}</div>
      </td>
      <td className="py-3 px-4 whitespace-nowrap">
        {isAbnormal ? (
          <AbnormalTag />
        ) : (
          <span className="text-[11px] text-muted-foreground">{isSigned ? 'No abnormal results' : '—'}</span>
        )}
      </td>
      <td className="py-3 px-4 text-right whitespace-nowrap">
        <div className="flex items-center justify-end gap-1.5">
          <Button asChild size="sm" variant={isSigned ? 'outline' : 'default'} className="h-8 gap-1 text-xs font-semibold">
            <Link href={`/reports/${report.id}/${nextStep.page}`}>
              {isSigned ? <Eye className="w-3.5 h-3.5" /> : <FileEdit className="w-3.5 h-3.5" />}
              {nextStep.label}
            </Link>
          </Button>
          <button
            type="button"
            onClick={() => onOpenWhatsApp(report)}
            disabled={!canSendToPatient(report)}
            className="p-1.5 text-muted-foreground hover:text-[#25D366] hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded transition-colors disabled:opacity-40 disabled:pointer-events-none"
            title="Send on WhatsApp"
          >
            <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
          </button>
          <button
            type="button"
            onClick={() => onDownloadPdf(report)}
            disabled={isDownloading}
            className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors disabled:opacity-50"
            title="Download PDF"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
