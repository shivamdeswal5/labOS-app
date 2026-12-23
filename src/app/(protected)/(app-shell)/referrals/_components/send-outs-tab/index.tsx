'use client';

import { useState } from 'react';
import { ArrowDownToLine, CheckCircle2, Clock, Package, Receipt, Truck } from 'lucide-react';
import { EmptyState, QueryErrorState, TablePagination, TableSkeleton } from '@/components/shared';
import { Notice, type NoticeMessage } from '@/components/shared/notice';
import { StatCard } from '@/components/shared/stat-card';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { useListOutsourcedTests } from '@/features/referrals/list-outsourced-tests/use-list-outsourced-tests';
import type { OutsourcedTest } from '@/features/referrals/referrals.interface';
import { useUpdateOutsourcedStatus } from '@/features/referrals/update-outsourced-status/use-update-outsourced-status';
import { useRBAC } from '@/hooks/use-rbac';
import { useSearchParam } from '@/hooks/use-search-param';
import { useTablePage } from '@/hooks/use-table-page';
import { useURLState } from '@/hooks/use-url-state';
import { exportToCsv } from '@/lib/csv-exporter';
import { formatCurrency, formatDateTime, todayInIndia } from '@/lib/formatters';
import { NewSendOutModal } from './_components/new-send-out-modal';
import { ReceiveResultModal } from './_components/receive-result-modal';
import { SendOutList } from './_components/send-out-list';
import { SEND_OUT_STATUS_LABELS } from './send-outs-tab.constants';

const STATUS_FILTERS = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING', label: SEND_OUT_STATUS_LABELS.PENDING },
  { value: 'SENT', label: SEND_OUT_STATUS_LABELS.SENT },
  { value: 'RECEIVED', label: SEND_OUT_STATUS_LABELS.RECEIVED },
] as const;

function exportSendOuts(tests: OutsourcedTest[]) {
  exportToCsv({
    filename: `tests-sent-out-${todayInIndia()}`,
    headers: ['Report', 'Patient', 'Test', 'Sent to', 'Courier', 'Tracking number', 'Status', 'Cost (INR)', 'Sent on', 'Notes'],
    rows: tests.map((test) => [
      test.reportNumber,
      test.patientName,
      test.testName,
      test.referenceLabName,
      test.courierName,
      test.courierTrackingNumber,
      SEND_OUT_STATUS_LABELS[test.status],
      test.cost,
      test.sentAt && formatDateTime(test.sentAt),
      test.notes,
    ]),
  });
}

/** Tests this lab sends to another laboratory, from handing over the sample to typing in the result. */
export function SendOutsTab() {
  const { data: tests = [], isLoading, error, refetch, isFetching } = useListOutsourcedTests();
  const updateStatus = useUpdateOutsourcedStatus();
  const { can } = useRBAC();
  const { getParam, setParams } = useURLState();
  const [search, setSearch] = useSearchParam();
  const [isNewSendOutOpen, setIsNewSendOutOpen] = useState(false);
  const [testToReceive, setTestToReceive] = useState<OutsourcedTest | null>(null);
  const [notice, setNotice] = useState<NoticeMessage | null>(null);

  const status = STATUS_FILTERS.find((option) => option.value === getParam('status'))?.value ?? 'ALL';
  const term = search.trim().toLowerCase();
  const matchingTests = tests.filter(
    (test) =>
      (status === 'ALL' || test.status === status) &&
      [test.testName, test.referenceLabName, test.patientName, test.reportNumber, test.courierTrackingNumber].some((text) =>
        (text ?? '').toLowerCase().includes(term),
      ),
  );
  const visibleTests = useTablePage(matchingTests);
  const isLoaded = !isLoading && !error;
  const countOf = (counted: OutsourcedTest['status']) => (isLoaded ? tests.filter((test) => test.status === counted).length : '—');
  const totalCost = tests.filter((test) => test.status !== 'CANCELLED').reduce((sum, test) => sum + (test.cost ?? 0), 0);

  const markAsSent = (test: OutsourcedTest) =>
    updateStatus.mutate(
      { id: test.id, dto: { status: 'SENT' } },
      {
        onSuccess: () => setNotice({ tone: 'success', text: `${test.testName} for ${test.patientName} is marked as sent to ${test.referenceLabName}.` }),
        onError: (failure) => setNotice({ tone: 'error', text: `${test.testName} was not marked as sent: ${failure.message}` }),
      },
    );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label={SEND_OUT_STATUS_LABELS.PENDING} value={countOf('PENDING')} icon={Clock} />
        <StatCard label="Waiting for a result" value={countOf('SENT')} icon={Truck} />
        <StatCard label={SEND_OUT_STATUS_LABELS.RECEIVED} value={countOf('RECEIVED')} icon={CheckCircle2} />
        <StatCard label="Total cost" value={isLoaded ? formatCurrency(totalCost) : '—'} detail="all time" icon={Receipt} />
      </div>

      <div className="p-3 bg-card rounded-lg border border-border flex flex-wrap items-center gap-3 shadow-xs">
        <SearchInput
          value={search}
          onChange={setSearch}
          label="Search tests sent out"
          placeholder="Search by patient, report number, test, lab or tracking number"
          className="flex-1 min-w-56 max-w-md"
        />
        <SegmentedTabs
          label="Status"
          tabs={STATUS_FILTERS}
          value={status}
          onChange={(next) => setParams({ status: next === 'ALL' ? null : next, page: null })}
        />
        <div className="flex items-center gap-2 sm:ml-auto">
          <Button
            type="button"
            variant="outline"
            onClick={() => exportSendOuts(matchingTests)}
            disabled={matchingTests.length === 0}
            className="gap-1.5 text-xs"
          >
            <ArrowDownToLine className="w-3.5 h-3.5" />
            Export CSV
          </Button>
          {can('REFERRALS:DISPATCH_OUTSOURCED') && (
            <Button type="button" onClick={() => setIsNewSendOutOpen(true)} className="gap-1.5 text-xs">
              <Package className="w-4 h-4" />
              Send a test out
            </Button>
          )}
        </div>
      </div>

      <Notice notice={notice} onDismiss={() => setNotice(null)} />
      {error && <QueryErrorState title="The tests could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />}
      {isLoading && <TableSkeleton columns={6} />}
      {isLoaded && matchingTests.length === 0 && (
        <EmptyState
          icon={Truck}
          title={tests.length === 0 ? 'No tests sent out yet' : 'No test matches your search'}
          description={tests.length === 0 ? 'Record a test here when another lab runs it for you.' : 'Change the search or the filter.'}
        />
      )}
      {matchingTests.length > 0 && (
        <>
          <SendOutList
            tests={visibleTests}
            updatingId={updateStatus.isPending ? updateStatus.variables.id : undefined}
            onMarkAsSent={markAsSent}
            onReceive={setTestToReceive}
          />
          <TablePagination totalCount={matchingTests.length} />
        </>
      )}

      {isNewSendOutOpen && <NewSendOutModal onClose={() => setIsNewSendOutOpen(false)} />}
      {testToReceive && <ReceiveResultModal test={testToReceive} onClose={() => setTestToReceive(null)} />}
    </div>
  );
}
