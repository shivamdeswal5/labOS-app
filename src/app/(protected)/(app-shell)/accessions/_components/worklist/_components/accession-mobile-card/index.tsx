'use client';

import { describeAgeAndSex } from '@/lib/patient-age';
import { describeSpecimens } from '@/lib/specimen-label';
import Link from 'next/link';
import {
  FileEdit,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import { formatDateTime, formatRelativeTime } from '@/lib/formatters';
import { ReportStatusBadge } from '@/components/shared/report-status-badge';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { canSendToPatient, hasAbnormalResult, rulesFor } from '@/lib/report-status';

interface AccessionMobileCardProps {
  report: DetailedReport;
  onOpenWhatsApp: (report: DetailedReport) => void;
}

export function AccessionMobileCard({ report, onOpenWhatsApp }: AccessionMobileCardProps) {
  const patient = report.patient;
  const { isSigned, nextStep } = rulesFor(report);
  const isAbnormal = hasAbnormalResult(report);
  const panelTitles = report.reportPanels?.map((rp) => rp.panel?.name).filter(Boolean).join(', ') || 'No tests listed';
  const specimenType = describeSpecimens(report.reportPanels);

  return (
    <div className="bg-card p-4 rounded-xl border border-border shadow-sm space-y-3">
      {/* Top Header: Accession ID, Status & Critical Tag */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-foreground bg-muted px-2 py-0.5 rounded border border-border">
            {report.reportNumber}
          </span>
          {isAbnormal && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300 font-mono text-[9px] font-bold uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
              Abnormal
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 font-mono text-[10px]">
          {report.invoice?.paymentStatus === 'PAID' ? (
            <span className="text-[9px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.2 rounded border border-emerald-500/20">
              PAID
            </span>
          ) : report.invoice ? (
            <span className="text-[9px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.2 rounded border border-amber-500/20">
              ₹{report.invoice.totalAmount} DUE
            </span>
          ) : null}

          <ReportStatusBadge status={report.status} />
        </div>
      </div>

      {/* Patient Information */}
      <div className="flex flex-col">
        <span className="font-bold text-sm text-foreground">{patient?.name || 'Walk-in Patient'}</span>
        <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground mt-0.5">
          <span>{describeAgeAndSex(patient)}</span>
          <span>•</span>
          <span>{patient?.patientNumber || '—'}</span>
          <span>•</span>
          <span>{patient?.phone}</span>
        </div>
      </div>

      {/* Test Panels & Specimen Tube */}
      <div className="p-2 bg-muted/40 rounded-lg border border-border/60 flex flex-col gap-1 text-xs">
        <div className="font-medium text-foreground">{panelTitles}</div>
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>{specimenType}</span>
          <span>Ref: {report.refByDoctor?.name || 'Self'}</span>
        </div>
      </div>

      {/* Timestamps */}
      <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground">
        <span>{formatDateTime(report.createdAt)}</span>
        <span>{formatRelativeTime(report.createdAt)}</span>
      </div>

      {/* Bottom Action Buttons (44px min height touch ergonomics) */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <Button asChild variant={isSigned ? 'outline' : 'default'} className="h-11 gap-1 text-xs font-semibold">
          <Link href={`/reports/${report.id}/${nextStep.page}`}>
            {isSigned ? <Eye className="w-4 h-4" /> : <FileEdit className="w-4 h-4" />}
            {nextStep.label}
          </Link>
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenWhatsApp(report)}
          disabled={!canSendToPatient(report)}
          className="h-11 gap-1 text-xs font-semibold text-[#25D366] hover:bg-emerald-50 dark:hover:bg-emerald-950/20 col-span-1 border-emerald-500/30"
        >
          <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
          <span>WhatsApp</span>
        </Button>
      </div>
    </div>
  );
}
