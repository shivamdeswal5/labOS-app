'use client';

import { useState } from 'react';
import { ArrowDownToLine, ArrowLeft, IndianRupee, Stethoscope, UserPlus, Wallet } from 'lucide-react';
import { EmptyState, QueryErrorState, TableSkeleton } from '@/components/shared';
import { LoadErrors } from '@/components/shared/load-errors';
import { StatCard } from '@/components/shared/stat-card';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { useGetCommissionSummary } from '@/features/referrals/get-commission-summary/use-get-commission-summary';
import { useListDoctors } from '@/features/referrals/list-doctors/use-list-doctors';
import type { ReferringDoctor } from '@/features/referrals/referrals.interface';
import { useSearchParam } from '@/hooks/use-search-param';
import { useURLState } from '@/hooks/use-url-state';
import { exportToCsv } from '@/lib/csv-exporter';
import { formatCurrency, todayInIndia } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { AddDoctorModal } from './_components/add-doctor-modal';
import { DoctorLedger } from './_components/doctor-ledger';
import { DoctorTable } from './_components/doctor-table';
import { describeCommission } from './doctors-tab.formatter';

const BALANCE_FILTERS = [
  { value: 'ALL', label: 'All' },
  { value: 'OWED', label: 'Unpaid' },
  { value: 'CLEAR', label: 'Nothing owed' },
] as const;

function exportDoctors(doctors: ReferringDoctor[]) {
  exportToCsv({
    filename: `referring-doctors-${todayInIndia()}`,
    headers: ['Doctor', 'Clinic', 'Phone', 'Commission', 'Entries', 'Unpaid (INR)', 'Paid (INR)'],
    rows: doctors.map((doctor) => [
      doctor.name,
      doctor.clinic,
      doctor.phone,
      describeCommission(doctor),
      doctor.activeCasesCount,
      doctor.pendingAmount,
      doctor.settledAmount,
    ]),
  });
}

/** Referring doctors and what the lab owes them. On phones the list and the ledger take turns on the screen. */
export function DoctorsTab() {
  const { data: doctors = [], isLoading, error, refetch, isFetching } = useListDoctors();
  const { data: summary, error: summaryError } = useGetCommissionSummary();
  const { getParam, setParams } = useURLState();
  const [search, setSearch] = useSearchParam();
  const [isAddDoctorOpen, setIsAddDoctorOpen] = useState(false);

  const balance = BALANCE_FILTERS.find((option) => option.value === getParam('balance'))?.value ?? 'ALL';
  const term = search.trim().toLowerCase();
  const matchingDoctors = doctors.filter(
    (doctor) =>
      (balance === 'ALL' || doctor.pendingAmount > 0 === (balance === 'OWED')) &&
      [doctor.name, doctor.clinic, doctor.phone].some((text) => (text ?? '').toLowerCase().includes(term)),
  );
  const openedDoctor = doctors.find((doctor) => doctor.id === getParam('doctor'));
  const shownDoctor = openedDoctor ?? matchingDoctors[0];

  return (
    <div className="space-y-4">
      <LoadErrors errors={[summaryError]} />
      <div className={cn('grid grid-cols-2 gap-3 *:first:col-span-2 sm:grid-cols-3 sm:*:first:col-span-1', openedDoctor && 'hidden xl:grid')}>
        <StatCard label="Referring doctors" value={isLoading || error ? '—' : doctors.length} icon={Stethoscope} />
        <StatCard label="Commission not paid yet" value={summary ? formatCurrency(summary.totalPending) : '—'} icon={Wallet} />
        <StatCard label="Commission paid" value={summary ? formatCurrency(summary.totalSettled) : '—'} detail="all time" icon={IndianRupee} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className={cn('xl:col-span-7 xl:block space-y-3', openedDoctor && 'hidden')}>
          <div className="flex flex-wrap items-center gap-3">
            <SearchInput
              value={search}
              onChange={setSearch}
              label="Search doctors"
              placeholder="Search by name, clinic or phone"
              className="flex-1 min-w-56"
            />
            <SegmentedTabs
              label="Balance"
              tabs={BALANCE_FILTERS}
              value={balance}
              onChange={(next) => setParams({ balance: next === 'ALL' ? null : next, page: null })}
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => exportDoctors(matchingDoctors)}
              disabled={matchingDoctors.length === 0}
              className="gap-1.5 text-sm"
            >
              <ArrowDownToLine className="w-3.5 h-3.5" />
              Export CSV
            </Button>
            <Button type="button" onClick={() => setIsAddDoctorOpen(true)} className="gap-1.5 text-sm">
              <UserPlus className="w-4 h-4" />
              Add doctor
            </Button>
          </div>

          {error && <QueryErrorState title="The doctors could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />}
          {isLoading && <TableSkeleton columns={4} />}
          {!isLoading && !error && matchingDoctors.length === 0 && (
            <EmptyState
              icon={Stethoscope}
              title={doctors.length === 0 ? 'No doctors yet' : 'No doctor matches your search'}
              description={doctors.length === 0 ? 'Add the doctors who send you patients.' : 'Change the search or the filter.'}
            />
          )}
          {matchingDoctors.length > 0 && (
            <DoctorTable doctors={matchingDoctors} selectedId={shownDoctor?.id} onSelect={(id) => setParams({ doctor: id })} />
          )}
        </div>

        <div className={cn('xl:col-span-5 xl:block space-y-3', !openedDoctor && 'hidden')}>
          <Button type="button" variant="ghost" onClick={() => setParams({ doctor: null })} className="xl:hidden gap-1.5 text-sm">
            <ArrowLeft className="w-4 h-4" />
            All doctors
          </Button>
          {shownDoctor && <DoctorLedger key={shownDoctor.id} doctor={shownDoctor} />}
        </div>
      </div>

      {isAddDoctorOpen && <AddDoctorModal onClose={() => setIsAddDoctorOpen(false)} />}
    </div>
  );
}
