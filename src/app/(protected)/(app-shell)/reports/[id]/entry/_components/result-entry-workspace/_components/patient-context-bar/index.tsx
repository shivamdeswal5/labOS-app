'use client';

import Link from 'next/link';
import {
  Clock,
  User,
  Stethoscope,
  FlaskConical,
  ChevronLeft,
} from 'lucide-react';
import { ReportStatusBadge } from '@/components/shared/report-status-badge';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { describeAgeAndSex } from '@/lib/patient-age';

interface PatientContextBarProps {
  report: DetailedReport;
}

export function PatientContextBar({ report }: PatientContextBarProps) {
  const patient = report.patient;

  /** The slowest test decides when the report can be ready. 0: the lab has not set it. */
  const turnaroundMinutes = Math.max(0, ...report.reportPanels.map(({ panel }) => panel?.tatMinutes ?? 0));

  const panelTitles = report.reportPanels
    ?.map((rp) => rp.panel?.name)
    .filter(Boolean)
    .join(', ') || 'No tests';

  return (
    <div className="w-full bg-card border-b border-border px-4 py-2.5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Accession & Patient Metadata */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm">
          <Link
            href="/accessions"
            className="p-1 -ml-1 text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors"
            title="Back to worklist"
          >
            <ChevronLeft className="w-4 h-4" />
          </Link>

          {/* Accession ID Badge */}
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-primary text-primary-foreground tracking-wide">
            Report #{report.reportNumber}
          </span>

          <span className="text-muted-foreground hidden sm:inline">|</span>

          {/* Patient Name & Demographics */}
          <div className="flex items-center gap-1.5 font-medium text-foreground">
            <User className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="font-semibold">{patient?.name || 'Patient name missing'}</span>
            <span className="text-muted-foreground font-normal">
              ({describeAgeAndSex(patient)})
            </span>
          </div>

          <span className="text-muted-foreground hidden md:inline">|</span>

          {/* Referring Doctor */}
          <div className="hidden md:flex items-center gap-1.5 text-muted-foreground">
            <Stethoscope className="w-3.5 h-3.5" />
            <span>
              Ref: <strong className="text-foreground font-medium">{report.refByDoctor?.name || 'Self / Direct'}</strong>
            </span>
          </div>

          <span className="text-muted-foreground hidden lg:inline">|</span>

          {/* Panel Name */}
          <div className="hidden lg:flex items-center gap-1.5 text-muted-foreground truncate max-w-xs xl:max-w-md">
            <FlaskConical className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="truncate" title={panelTitles}>
              Test: <span className="text-foreground font-medium">{panelTitles}</span>
            </span>
          </div>
        </div>

        {/* Right: Telemetry & Finalization Status */}
        <div className="flex items-center gap-2 shrink-0">
          {turnaroundMinutes > 0 && (
            <div className="hidden sm:flex items-center gap-1 text-xs font-mono text-muted-foreground bg-muted/60 px-2 py-1 rounded">
              <Clock className="w-3 h-3" />
              <span>Usual turnaround: {turnaroundMinutes} min</span>
            </div>
          )}

          <ReportStatusBadge status={report.status} />
        </div>
      </div>
    </div>
  );
}
