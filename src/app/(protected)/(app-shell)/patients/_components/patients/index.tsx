'use client';

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { PageHero } from '@/components/layout/page-hero';
import { RecordHero, RecordSheet, SplitPage } from '@/components/layout/split-page';
import { RecordSkeleton, SplitPageSkeleton } from '@/components/layout/split-page/split-page-skeleton';
import { WorkSheet } from '@/components/layout/work-sheet';
import { QueryErrorState } from '@/components/shared';
import { useGetPatient } from '@/features/patients/get-patient/use-get-patient';
import { useListPatients } from '@/features/patients/list-patients/use-list-patients';
import type { Patient } from '@/features/patients/patients.interface';
import { patientsQueryKeys } from '@/features/patients/patients.query-keys';
import { useOpenedRecord } from '@/hooks/use-opened-record';
import { useSearchParam } from '@/hooks/use-search-param';
import { PatientList } from '../patient-list';
import { PatientRecord } from '../patient-record';

const PATIENTS_AT_ONCE = 50;

/** The search and the opened patient live in the URL. */
export function Patients() {
  const queryClient = useQueryClient();
  const { openedId, openRecord, closeRecord } = useOpenedRecord('patient');
  const [searchText, setSearchText, urlSearch] = useSearchParam();
  const search = urlSearch.trim();
  const [limit, setLimit] = useState(PATIENTS_AT_ONCE);
  const { data: page, isLoading, error, refetch, isFetching, isPlaceholderData } = useListPatients(search, { page: 1, limit });
  const listedPatient = page?.data.find(({ id }) => id === openedId);
  // Asked for on its own only when the list does not have them, for example after a new search.
  const patientQuery = useGetPatient(isLoading || listedPatient ? null : openedId);

  if (isLoading) return <SplitPageSkeleton onRetry={refetch} isRecordOpen={openedId !== null} />;
  if (!page) {
    return (
      <>
        <PageHero>
          <h1 className="text-[36px] leading-tight font-medium tracking-tight">Patients</h1>
        </PageHero>
        <WorkSheet className="p-4 sm:p-6">
          <QueryErrorState title="The patients could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />
        </WorkSheet>
      </>
    );
  }

  const shownPatient = openedId ? (listedPatient ?? patientQuery.data) : page.data[0];
  const openPatient = (patient: Patient) => {
    // The record then stays open when the list moves on to other patients.
    queryClient.setQueryData(patientsQueryKeys.detail(patient.id), patient);
    openRecord(patient.id);
  };

  return (
    <SplitPage
      isRecordOpen={openedId !== null}
      list={
        <PatientList
          page={page}
          isStale={isPlaceholderData}
          searchText={searchText}
          onSearchChange={setSearchText}
          search={search}
          selectedId={shownPatient?.id}
          onOpen={openPatient}
          onShowMore={() => setLimit(limit + PATIENTS_AT_ONCE)}
        />
      }
      record={
        shownPatient ? (
          <PatientRecord
            key={shownPatient.id}
            patient={shownPatient}
            relatives={page.data.filter(({ id, phone }) => phone && phone === shownPatient.phone && id !== shownPatient.id)}
            onOpenPatient={openPatient}
            onBack={closeRecord}
          />
        ) : patientQuery.isLoading ? (
          <RecordSkeleton />
        ) : (
          <>
            <RecordHero>
              <h1 className="py-6 text-[44px] leading-[1.05] font-medium tracking-[-0.03em]">{patientQuery.error ? 'Patient' : 'Nobody to show'}</h1>
            </RecordHero>
            <RecordSheet>
              {patientQuery.error ? (
                <QueryErrorState
                  title="The patient could not be loaded"
                  error={patientQuery.error}
                  onRetry={patientQuery.refetch}
                  isRetrying={patientQuery.isFetching}
                />
              ) : (
                <p className="text-muted-foreground">Results and visits stand here once a patient is chosen.</p>
              )}
            </RecordSheet>
          </>
        )
      }
    />
  );
}
