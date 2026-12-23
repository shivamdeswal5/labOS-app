'use client';

import { describeAgeAndSex } from '@/lib/patient-age';
import { describeSpecimens } from '@/lib/specimen-label';
import { useState } from 'react';
import Link from 'next/link';
import {
  FileEdit,
  Eye,
  Download,
  FlaskConical,
  FilePlus2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import { formatDateTime, formatRelativeTime } from '@/lib/formatters';
import { EmptyState, EllipsisCell, TablePagination } from '@/components/shared';
import { getReportPdf } from '@/features/reports/get-report-pdf/get-report-pdf.service';
import { saveReportPdf } from '@/lib/save-report-pdf';
import { ReportStatusBadge } from '@/components/shared/report-status-badge';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { canSendToPatient, hasAbnormalResult, rulesFor } from '@/lib/report-status';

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
            {reports.map((report) => {
              const patient = report.patient;
              const { isSigned, nextStep } = rulesFor(report);
              const isAbnormal = hasAbnormalResult(report);
              const panelTitles = report.reportPanels?.map((rp) => rp.panel?.name).filter(Boolean).join(', ') || 'No tests listed';
              const specimenType = describeSpecimens(report.reportPanels);

              return (
                <tr
                  key={report.id}
                  className={`hover:bg-muted/30 transition-colors group ${
                    isAbnormal ? 'border-l-4 border-l-destructive bg-destructive/[0.03]' : ''
                  }`}
                >
                  {/* Accession Barcode & Status */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex flex-col gap-1">
                      <span className="font-mono text-xs font-bold text-foreground bg-muted px-2 py-0.5 rounded border border-border w-fit">
                        {report.reportNumber}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                        <ReportStatusBadge status={report.status} />

                        {report.invoice?.paymentStatus === 'PAID' ? (
                          <span className="text-[9px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.2 rounded border border-emerald-500/20">
                            PAID{report.invoice.paymentMethod && ` • ${report.invoice.paymentMethod}`}
                          </span>
                        ) : report.invoice ? (
                          <span className="text-[9px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.2 rounded border border-amber-500/20">
                            ₹{report.invoice.totalAmount} UNPAID
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </td>

                  {/* Patient Demographics & MRN */}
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

                  {/* Diagnostic Panels & Specimen Tube */}
                  <td className="py-3 px-4 min-w-[200px]">
                    <div className="flex flex-col">
                      <EllipsisCell
                        value={panelTitles}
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

                  {/* Referring Clinician */}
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

                  {/* Accession Timestamp */}
                  <td className="py-3 px-4 whitespace-nowrap text-muted-foreground font-mono text-[11px]">
                    <div>{formatDateTime(report.createdAt)}</div>
                    <div className="text-[10px] text-muted-foreground/80">{formatRelativeTime(report.createdAt)}</div>
                  </td>

                  {/* Telemetry Critical Flag */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    {isAbnormal ? (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300 font-mono text-[10px] font-bold uppercase border border-red-200 dark:border-red-900">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                        Abnormal
                      </span>
                    ) : (
                      <span className="text-[11px] text-muted-foreground">{isSigned ? 'No abnormal results' : '—'}</span>
                    )}
                  </td>

                  {/* Inline Actions */}
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button asChild size="sm" variant={isSigned ? 'outline' : 'default'} className="h-8 gap-1 text-xs font-semibold">
                        <Link href={`/reports/${report.id}/${nextStep.page}`}>
                          {isSigned ? <Eye className="w-3.5 h-3.5" /> : <FileEdit className="w-3.5 h-3.5" />}
                          {nextStep.label}
                        </Link>
                      </Button>

                      {/* WhatsApp Trigger */}
                      <button
                        type="button"
                        onClick={() => onOpenWhatsApp(report)}
                        disabled={!canSendToPatient(report)}
                        className="p-1.5 text-muted-foreground hover:text-[#25D366] hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded transition-colors disabled:opacity-40 disabled:pointer-events-none"
                        title="Send on WhatsApp"
                      >
                        <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                      </button>

                      {/* PDF Download Trigger */}
                      <button
                        type="button"
                        onClick={() => handleDownloadPdf(report)}
                        disabled={downloadingId === report.id}
                        className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors disabled:opacity-50"
                        title="Download PDF"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* URL-Synchronized Table Pagination */}
      <TablePagination totalCount={totalCount} />
    </div>
  );
}
