'use client';

import { PHONE } from '@/lib/phone-width';
import { useState } from 'react';
import Link from 'next/link';
import { Pencil, Phone, Plus } from 'lucide-react';
import { RecordBar, RecordFoot, RecordHero, RecordSheet } from '@/components/layout/split-page';
import { QueryErrorState } from '@/components/shared';
import { LoadingState } from '@/components/shared/loading-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { Patient } from '@/features/patients/patients.interface';
import { useListPatientReports } from '@/features/reports/list-patient-reports/use-list-patient-reports';
import { useRBAC } from '@/hooks/use-rbac';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { describeAgeAndSex } from '@/lib/patient-age';
import { formatPhone } from '@/lib/phone';
import { rulesFor } from '@/lib/report-status';
import { EditPatientDrawer } from './_components/edit-patient-drawer';
import { PatientVisits } from './_components/patient-visits';
import { ResultChart } from './_components/result-chart';
import { ResultStar } from './_components/result-star';
import { ResultTiles } from './_components/result-tiles';
import { describeRange, namesOfTests, toTrendSeries } from './patient-record.formatter';

interface PatientRecordProps {
  patient: Patient;
  /** Others in the list with the same phone number: families often share one. */
  relatives: Patient[];
  onOpenPatient: (patient: Patient) => void;
  onBack: () => void;
}

const REPORTS_AT_ONCE = 50;

/** One patient: the result that matters most and how it changed, then every test and every visit. */
export function PatientRecord({ patient, relatives, onOpenPatient, onBack }: PatientRecordProps) {
  const { can } = useRBAC();
  const [limit, setLimit] = useState(REPORTS_AT_ONCE);
  const [chosenKey, setChosenKey] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const { data: page, isLoading, error, refetch, isFetching } = useListPatientReports(patient.id, limit);

  const reports = page?.data ?? [];
  const allSeries = toTrendSeries(reports, patient.sex);
  const chosen = allSeries.find(({ key }) => key === chosenKey) ?? allSeries[0];
  const openReports = reports.filter((report) => !rulesFor(report).isSigned);
  const unpaidReports = reports.filter(({ amountDue }) => amountDue);
  const canRegister = can('REPORTS:CREATE');
  const who = describeAgeAndSex(patient);

  const editButton = (variant: 'onDeep' | 'outline') =>
    canRegister && (
      <Button type="button" variant={variant} onClick={() => setIsEditing(true)}>
        <Pencil className="size-4.5" />
        {variant === 'outline' ? 'Edit' : 'Edit details'}
      </Button>
    );
  const newSampleButton = (variant: 'mint' | 'default') =>
    canRegister && (
      <Button asChild variant={variant}>
        <Link href={`/reports/new?patientId=${patient.id}`}>
          <Plus className="size-4.5" />
          New sample
        </Link>
      </Button>
    );
  // On a phone the finger is at the tiles, the star above: bring it back into sight.
  const chooseResult = (key: string) => {
    setChosenKey(key);
    if (window.matchMedia(PHONE).matches) window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <RecordBar title={patient.name} subtitle={who} backLabel="Back to all patients" onBack={onBack}>
        {patient.phone && (
          <Button asChild variant="ghost" size="icon" className="hover:bg-white/10">
            <a href={`tel:${patient.phone}`} aria-label="Phone this patient">
              <Phone className="size-5" />
            </a>
          </Button>
        )}
      </RecordBar>

      <RecordHero>
        <div className="hidden flex-wrap items-center gap-x-3 gap-y-4 sm:flex">
          <div className="min-w-0 flex-[1_1_280px]">
            <h1 className="text-[44px] leading-[1.05] font-medium tracking-[-0.03em] wrap-anywhere">{patient.name}</h1>
            <p className="mt-2.5 text-base text-deep-muted">{[who, patient.phone && formatPhone(patient.phone)].filter(Boolean).join(', ')}</p>
          </div>
          {editButton('onDeep')}
          {newSampleButton('mint')}
        </div>
        {relatives.length > 0 && (
          <p className="flex flex-wrap items-center gap-x-3 text-deep-muted">
            Same phone number:
            {relatives.map((relative) => (
              <Button key={relative.id} type="button" variant="link" size="sm" onClick={() => onOpenPatient(relative)} className="px-0 font-normal text-mint">
                {relative.name}
              </Button>
            ))}
          </p>
        )}
        {chosen && <ResultStar series={chosen} />}
        {isLoading && <Skeleton className="h-24 bg-white/10 sm:mt-9 sm:h-52" />}
        {page && !chosen && <p className="mt-3 text-lg text-deep-muted sm:mt-8">No signed results yet</p>}
      </RecordHero>

      <RecordSheet aria-label="Results and visits" className="space-y-8">
        {error && <QueryErrorState title="The past reports could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />}
        {isLoading && (
          <LoadingState onRetry={refetch}>
            <div className="space-y-4">
              {[0, 1, 2, 3, 4].map((row) => (
                <Skeleton key={row} className="h-12" />
              ))}
            </div>
          </LoadingState>
        )}
        {(unpaidReports.length > 0 || openReports.length > 0) && (
          <div className="space-y-4">
            {unpaidReports.map((report) => (
              <p key={report.id} className="flex flex-wrap items-baseline justify-between gap-x-3 rounded-[14px] bg-secondary px-4 py-3.5">
                <strong className="font-semibold">
                  {formatCurrency(report.amountDue ?? 0)} to collect{!rulesFor(report).isSigned && ' after the report'}
                </strong>
                <span className="text-sm">Report {report.reportNumber}</span>
              </p>
            ))}
            {openReports.map((report) => (
              <div key={report.id} className="flex items-center gap-4">
                <p className="min-w-0 flex-1">
                  <strong className="block text-base leading-snug font-semibold">{namesOfTests(report)}</strong>
                  <span className="text-muted-foreground">
                    {formatDate(report.createdAt)}, {report.values.length === 0 ? 'no results yet' : 'not signed yet'}
                  </span>
                </p>
                <Button asChild variant="outline">
                  <Link href={`/reports/${report.id}/entry`}>Open</Link>
                </Button>
              </div>
            ))}
          </div>
        )}
        {chosen && chosen.points.length > 1 && (
          <section aria-label={`${chosen.name} over time`} className="sm:hidden">
            <h2 className="text-lg font-semibold">{chosen.name} over time</h2>
            <p className="text-sm text-muted-foreground">{describeRange(chosen)}</p>
            <ResultChart series={chosen} isOnWhite />
          </section>
        )}
        {chosen && <ResultTiles allSeries={allSeries} chosenKey={chosen.key} onChoose={chooseResult} />}
        {page && <PatientVisits reports={reports} />}
        {page && reports.length < page.total && (
          <Button type="button" variant="outline" onClick={() => setLimit(limit + REPORTS_AT_ONCE)} disabled={isFetching}>
            {isFetching ? 'Loading…' : 'Show older visits'}
          </Button>
        )}
        <p className="text-sm text-muted-foreground">
          First visit: {formatDate(patient.createdAt)}. Patient number {patient.patientNumber}
          {patient.address && `. ${patient.address}`}
        </p>
      </RecordSheet>
      {canRegister && (
        <RecordFoot>
          {editButton('outline')}
          {newSampleButton('default')}
        </RecordFoot>
      )}

      {isEditing && <EditPatientDrawer patient={patient} onClose={() => setIsEditing(false)} />}
    </>
  );
}
