import { CutText } from '@/components/shared/cut-text';
import { ReportStatusBadge } from '@/components/shared/report-status-badge';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { formatDuration } from '@/lib/formatters';
import { describeAgeAndSex } from '@/lib/patient-age';

/** Whose results these are. It stays in sight so nobody types into the wrong report. */
export function PatientContextBar({ report }: { report: DetailedReport }) {
  const panels = report.reportPanels.flatMap(({ panel }) => panel ?? []);
  /** The slowest test decides when the report can be ready. 0: the lab has not set it. */
  const turnaroundMinutes = Math.max(0, ...panels.map(({ tatMinutes }) => tatMinutes ?? 0));
  const details = [
    describeAgeAndSex(report.patient),
    report.refByDoctor?.name ?? 'no doctor',
    panels.map(({ name }) => name).join(', '),
    turnaroundMinutes > 0 && `usually ready in ${formatDuration(turnaroundMinutes)}`,
  ].filter(Boolean);

  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-card px-4 py-3 shadow-sheet sm:sticky sm:top-20 sm:z-20 sm:px-6">
      <div className="min-w-0">
        <p className="text-lg font-semibold wrap-anywhere">{report.patient?.name || 'Patient name missing'}</p>
        <CutText className="text-muted-foreground">{details.join(', ')}</CutText>
      </div>
      <ReportStatusBadge status={report.status} />
    </div>
  );
}
