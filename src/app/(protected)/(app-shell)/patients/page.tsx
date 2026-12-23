'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft, UserPlus, Users } from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { EmptyState, PageHeader, QueryErrorState, TableSkeleton } from '@/components/shared';
import { RoleGate } from '@/components/shared/role-gate';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { useGetPatient } from '@/features/patients/get-patient/use-get-patient';
import { useListPatients } from '@/features/patients/list-patients/use-list-patients';
import { useRBAC } from '@/hooks/use-rbac';
import { useSearchParam } from '@/hooks/use-search-param';
import { useURLState } from '@/hooks/use-url-state';
import { ROUTE_PERMISSIONS } from '@/lib/access-control';
import { cn } from '@/lib/utils';
import { PatientList } from './_components/patient-list';
import { PatientRecord } from './_components/patient-record';

/** The opened patient lives in the URL. On phones the list and the record take turns on the screen. */
function Patients() {
  const { can } = useRBAC();
  const { getParam, setParams } = useURLState();
  const [search, setSearch] = useSearchParam();
  const { data: patients = [], isLoading, error, refetch, isFetching } = useListPatients(search.trim());
  const openedId = getParam('patient') || null;
  // Asked for on its own, so the record stays open when a new search no longer lists the patient.
  const patientQuery = useGetPatient(openedId);
  const shownPatient = openedId ? patientQuery.data : patients[0];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Patients & History"
        subtitle="Patient details, past reports and how results changed over time"
        icon={<Users className="w-4 h-4" />}
        breadcrumbs={[{ label: 'Patients & History' }]}
        actions={
          can('REPORTS:CREATE') && (
            <Button asChild className="gap-1.5 text-xs">
              <Link href="/reports/new">
                <UserPlus className="w-4 h-4" />
                New patient and sample
              </Link>
            </Button>
          )
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className={cn('xl:col-span-7 xl:block space-y-3', openedId && 'hidden')}>
          <SearchInput value={search} onChange={setSearch} label="Search patients" placeholder="Search by name, phone or patient number" />
          {error && <QueryErrorState title="The patients could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />}
          {isLoading && <TableSkeleton columns={3} />}
          {!isLoading && !error && patients.length === 0 && (
            <EmptyState
              icon={Users}
              title={search ? 'No patient matches your search' : 'No patients yet'}
              description={search ? 'Try the phone number or a part of the name.' : 'Patients are added when you register their first sample.'}
            />
          )}
          {patients.length > 0 && (
            <PatientList patients={patients} selectedId={shownPatient?.id} onSelect={(id) => setParams({ patient: id })} />
          )}
        </div>

        <div className={cn('xl:col-span-5 xl:block space-y-4', !openedId && 'hidden')}>
          <Button type="button" variant="ghost" onClick={() => setParams({ patient: null })} className="xl:hidden gap-1.5 text-xs">
            <ArrowLeft className="w-4 h-4" />
            All patients
          </Button>
          {patientQuery.error && (
            <QueryErrorState
              title="The patient could not be loaded"
              error={patientQuery.error}
              onRetry={patientQuery.refetch}
              isRetrying={patientQuery.isFetching}
            />
          )}
          {patientQuery.isLoading && <TableSkeleton rows={3} columns={2} />}
          {shownPatient && <PatientRecord key={shownPatient.id} patient={shownPatient} />}
        </div>
      </div>
    </div>
  );
}

export default function PatientsPage() {
  return (
    <PageContainer variant="full-bleed">
      <RoleGate allowedRoles={ROUTE_PERMISSIONS['/patients']} showDeniedView>
        <Suspense>
          <Patients />
        </Suspense>
      </RoleGate>
    </PageContainer>
  );
}
