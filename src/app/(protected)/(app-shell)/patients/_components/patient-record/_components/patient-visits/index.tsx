import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { PatientReport } from '@/features/reports/list-patient-reports/list-patient-reports.interface';
import { formatDate } from '@/lib/formatters';
import { rulesFor } from '@/lib/report-status';
import { cn } from '@/lib/utils';
import { sampledAt } from '@/lib/sampled-at';
import { countAbnormal, namesOfTests } from '../../patient-record.formatter';

/** Every signed report, newest first. */
export function PatientVisits({ reports }: { reports: PatientReport[] }) {
  const signedReports = reports.filter((report) => rulesFor(report).isSigned);

  return (
    <section>
      <h2 className="mb-2 text-xl font-semibold tracking-tight">Visits</h2>
      {signedReports.length === 0 && (
        <p className="text-muted-foreground">No signed reports yet. Results to compare appear here after the first one.</p>
      )}
      <ul className="-mx-3">
        {signedReports.map((report) => {
          const abnormalCount = countAbnormal(report);
          return (
            <li key={report.id}>
              <Link href={`/reports/${report.id}/preview?from=patients`} className="flex min-h-16 items-center gap-4 rounded-[14px] px-3 py-2 hover:bg-accent">
                <span className="min-w-0 flex-1">
                  <strong className="block text-base leading-snug font-semibold">{formatDate(sampledAt(report))}</strong>
                  <span className="text-muted-foreground">{namesOfTests(report)}</span>
                </span>
                <span className={cn('text-sm whitespace-nowrap', abnormalCount > 0 ? 'font-semibold text-caution' : 'text-muted-foreground')}>
                  {abnormalCount > 0 ? `${abnormalCount} outside normal` : 'None outside normal'}
                </span>
                <ChevronRight className="size-4.5 text-primary" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
