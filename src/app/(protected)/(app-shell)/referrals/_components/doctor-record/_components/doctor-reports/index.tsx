'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { QueryErrorState } from '@/components/shared';
import { CutText } from '@/components/shared/cut-text';
import { DoctorToPhone } from '@/components/shared/doctor-to-phone';
import { LoadingState } from '@/components/shared/loading-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useListReports } from '@/features/reports/list-reports/use-list-reports';
import type { ReferringDoctor } from '@/features/referrals/referrals.interface';
import type { ListedReport } from '@/features/reports/reports.interface';
import { useNow } from '@/hooks/use-now';
import { describeDue, describeProgress } from '@/lib/report-progress';
import { rulesFor } from '@/lib/report-status';
import { cn } from '@/lib/utils';

const REPORTS_AT_ONCE = 25;

/** What this doctor waits for, then what was signed. A critical result nobody phoned about stands above both. */
export function DoctorReports({ doctor }: { doctor: ReferringDoctor }) {
  const now = useNow();
  const [limit, setLimit] = useState(REPORTS_AT_ONCE);
  const { data: page, isLoading, error, refetch, isFetching } = useListReports({ doctorId: doctor.id }, { page: 1, limit });

  if (isLoading) {
    return (
      <LoadingState onRetry={refetch}>
        <div className="space-y-4">
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-12" />
          ))}
        </div>
      </LoadingState>
    );
  }
  if (!page) return <QueryErrorState title="Their reports could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />;

  const { data: reports, total, doctorsToPhone } = page;
  const isSigned = (report: ListedReport) => rulesFor(report).isSigned;
  const sections = [
    { title: 'Not ready yet', reports: reports.filter((report) => !isSigned(report)) },
    { title: 'Signed', reports: reports.filter(isSigned) },
  ].filter((section) => section.reports.length > 0);

  return (
    <>
      {doctorsToPhone
        .filter(({ doctorId }) => doctorId === doctor.id)
        .map((item) => (
          <DoctorToPhone key={item.reportId} item={item} isPatientNamed />
        ))}
      {sections.map((section) => (
        <section key={section.title}>
          <h2 className="mb-1.5 text-xl font-semibold tracking-tight">{section.title}</h2>
          <ul className="-mx-3">
            {section.reports.map((report) => (
              <li key={report.id}>
                <ReportLink report={report} now={now} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      {total === 0 && <p className="text-muted-foreground">No patients yet. Choose this doctor when you register a sample, and the report appears here.</p>}
      {reports.length < total && (
        <Button type="button" variant="outline" onClick={() => setLimit(limit + REPORTS_AT_ONCE)} disabled={isFetching}>
          {isFetching ? 'Loading…' : 'Show older reports'}
        </Button>
      )}
    </>
  );
}

function ReportLink({ report, now }: { report: ListedReport; now: number }) {
  const { isSigned } = rulesFor(report);
  const due = describeDue(report, now);
  return (
    <Link
      href={isSigned ? `/reports/${report.id}/preview?from=doctors` : `/reports/${report.id}/entry`}
      className="flex min-h-15 items-center gap-4 rounded-[14px] px-3 py-2 hover:bg-accent"
    >
      <span className="min-w-0 flex-1">
        <strong className="block text-base leading-snug font-semibold wrap-anywhere">{report.patient.name}</strong>
        <CutText className="text-sm text-muted-foreground">{report.tests.map(({ name }) => name).join(', ')}</CutText>
      </span>
      <span
        className={cn(
          'text-sm whitespace-nowrap',
          isSigned ? 'font-semibold text-signed' : due.tone === 'late' ? 'font-semibold text-destructive' : 'text-muted-foreground',
        )}
      >
        {isSigned ? describeProgress(report, now) : due.text}
      </span>
      <ChevronRight className="size-4.5 text-primary" />
    </Link>
  );
}
