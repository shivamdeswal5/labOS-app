'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { QueryErrorState } from '@/components/shared';
import { useGetCollection } from '@/features/collections/get-collection/use-get-collection';
import { useListPanels } from '@/features/panels/list-panels/use-list-panels';
import { useGetPatient } from '@/features/patients/get-patient/use-get-patient';
import { NewReportForm } from './_components/new-report-form';

function LoadingForm() {
  return (
    <PageContainer variant="contained">
      <div className="flex items-center justify-center gap-2 p-16 text-sm text-muted-foreground">
        <Loader2 className="w-4 h-4 animate-spin" />
        Loading…
      </div>
    </PageContainer>
  );
}

/**
 * `?patientId=` starts the form with a returning patient already chosen; `?collectionId=` fills in the details taken
 * when a home visit was booked; `?doctorId=` chooses the doctor.
 */
function NewReport() {
  const searchParams = useSearchParams();
  const visitQuery = useGetCollection(searchParams.get('collectionId'));
  const visit = visitQuery.data;
  const patientQuery = useGetPatient(searchParams.get('patientId') ?? visit?.patientId ?? null);
  // The form is filled in once, so it waits for the visit as it is now: an advance must not be missed.
  const isVisitOld = visitQuery.isFetching && !visitQuery.isFetchedAfterMount;
  const panelsQuery = useListPanels();

  if (patientQuery.isLoading || isVisitOld || (visit && panelsQuery.isLoading)) return <LoadingForm />;
  const failedQuery = [patientQuery, visitQuery].find((query) => query.error);
  if (failedQuery) {
    return (
      <PageContainer variant="contained">
        <QueryErrorState
          title={failedQuery === patientQuery ? 'The patient could not be loaded' : 'The home visit could not be loaded'}
          error={failedQuery.error}
          onRetry={failedQuery.refetch}
          isRetrying={failedQuery.isFetching}
        />
      </PageContainer>
    );
  }
  const patient = patientQuery.data;
  return (
    <NewReportForm
      key={visit?.id ?? patient?.id ?? 'new-patient'}
      initialPatient={patient}
      doctorId={searchParams.get('doctorId') ?? undefined}
      visited={visit && { visit, panels: panelsQuery.data ?? [] }}
    />
  );
}

export default function NewReportPage() {
  return (
    <Suspense fallback={<LoadingForm />}>
      <NewReport />
    </Suspense>
  );
}
