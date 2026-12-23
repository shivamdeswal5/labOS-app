'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { QueryErrorState } from '@/components/shared';
import { useGetCollection } from '@/features/collections/get-collection/use-get-collection';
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
 * when a home collection was booked.
 */
function NewReport() {
  const searchParams = useSearchParams();
  const patientQuery = useGetPatient(searchParams.get('patientId'));
  const collectionQuery = useGetCollection(searchParams.get('collectionId'));

  if (patientQuery.isLoading || collectionQuery.isLoading) return <LoadingForm />;
  const failedQuery = [patientQuery, collectionQuery].find((query) => query.error);
  if (failedQuery) {
    return (
      <PageContainer variant="contained">
        <QueryErrorState
          title={failedQuery === patientQuery ? 'The patient could not be loaded' : 'The home collection could not be loaded'}
          error={failedQuery.error}
          onRetry={failedQuery.refetch}
          isRetrying={failedQuery.isFetching}
        />
      </PageContainer>
    );
  }
  const patient = patientQuery.data;
  const collection = collectionQuery.data;
  return <NewReportForm key={patient?.id ?? collection?.id ?? 'new-patient'} initialPatient={patient} collection={collection} />;
}

export default function NewReportPage() {
  return (
    <Suspense fallback={<LoadingForm />}>
      <NewReport />
    </Suspense>
  );
}
