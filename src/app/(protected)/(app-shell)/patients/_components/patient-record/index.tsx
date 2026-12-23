'use client';

import Link from 'next/link';
import { FilePlus2 } from 'lucide-react';
import { QueryErrorState, TableSkeleton } from '@/components/shared';
import { Button } from '@/components/ui/button';
import type { Patient } from '@/features/patients/patients.interface';
import { useListReports } from '@/features/reports/list-reports/use-list-reports';
import { useRBAC } from '@/hooks/use-rbac';
import { describeAgeAndSex } from '@/lib/patient-age';
import { ReportHistory } from './_components/report-history';
import { ResultTrend } from './_components/result-trend';

/** One patient: details, how their results changed, and every past report. */
export function PatientRecord({ patient }: { patient: Patient }) {
  const { can } = useRBAC();
  const { data: reports = [], isLoading, error, refetch, isFetching } = useListReports(undefined, patient.id);

  return (
    <>
      <section className="bg-card p-4 rounded-xl border border-border shadow-sm space-y-3 text-xs">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-foreground">{patient.name}</h2>
            <p className="text-muted-foreground">
              {describeAgeAndSex(patient)} · <span className="font-mono">{patient.patientNumber}</span>
            </p>
          </div>
          {can('REPORTS:CREATE') && (
            <Button asChild size="sm" className="gap-1.5 shrink-0">
              <Link href={`/reports/new?patientId=${patient.id}`}>
                <FilePlus2 className="w-3.5 h-3.5" />
                New sample
              </Link>
            </Button>
          )}
        </div>
        <dl className="grid grid-cols-2 gap-3 pt-3 border-t border-border">
          <div>
            <dt className="text-muted-foreground">Phone</dt>
            <dd className="font-mono font-semibold text-foreground">{patient.phone || '—'}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Address</dt>
            <dd className="font-medium text-foreground">{patient.address || '—'}</dd>
          </div>
        </dl>
      </section>

      {error && <QueryErrorState title="The past reports could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />}
      {isLoading && <TableSkeleton rows={3} columns={2} />}
      {!isLoading && !error && (
        <>
          <ResultTrend reports={reports} sex={patient.sex} />
          <ReportHistory patient={patient} reports={reports} />
        </>
      )}
    </>
  );
}
