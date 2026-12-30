'use client';

import { useState } from 'react';
import { QueryErrorState } from '@/components/shared';
import { Button } from '@/components/ui/button';
import type { Invoice } from '@/features/billing/billing.interface';
import { listInvoices } from '@/features/billing/list-invoices/list-invoices.service';
import { useListInvoices } from '@/features/billing/list-invoices/use-list-invoices';
import { amountDueOf } from '@/lib/amount-due';
import { exportToCsv } from '@/lib/csv-exporter';
import { dayInIndia, formatCurrency, formatDateTime, formatDayMonth, todayInIndia } from '@/lib/formatters';
import { fetchAllPages } from '@/lib/page';
import { MoneyListSkeleton } from '../billing/billing-skeleton';
import { MoneyGroup, MoneyRow } from '../money-row';
import { MoneyListFoot } from '../money-row/money-list-foot';

const BILLS_AT_ONCE = 100;

interface DueBillsProps {
  search?: string;
  onOpen: (invoice: Invoice) => void;
  onTakePayment: (invoice: Invoice) => void;
}

const dueIn = (invoices: Invoice[]) => invoices.reduce((sum, invoice) => sum + amountDueOf(invoice), 0);

const describeSide = ({ createdAt, paidAmount }: Invoice) =>
  [dayInIndia(createdAt) === todayInIndia() ? '' : `Since ${formatDayMonth(createdAt)}`, paidAmount > 0 && `${formatCurrency(paidAmount)} paid`]
    .filter(Boolean)
    .join(', ');

/** Who still has to pay. Patients pay after the report, so signed ones come first. */
export function DueBills({ search, onOpen, onTakePayment }: DueBillsProps) {
  const [limit, setLimit] = useState(BILLS_AT_ONCE);
  const filter = { search, status: 'DUE' as const };
  const { data: page, error, refetch, isFetching, isPlaceholderData } = useListInvoices(filter, { page: 1, limit });

  if (error && !page) {
    return (
      <div className="p-5">
        <QueryErrorState title="The bills could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />
      </div>
    );
  }
  if (!page) return <MoneyListSkeleton />;

  const { data: invoices, total } = page;
  const isWhole = invoices.length === total;
  const groups = [
    { title: 'Report signed', isReady: true, invoices: invoices.filter(({ isReportSigned, reportId }) => isReportSigned || !reportId) },
    { title: 'Report not ready yet', isReady: false, invoices: invoices.filter(({ isReportSigned, reportId }) => !isReportSigned && reportId) },
  ].filter((group) => group.invoices.length > 0);

  const exportBills = async () =>
    exportToCsv({
      filename: `bills-to-collect-${todayInIndia()}`,
      headers: ['Bill number', 'Date', 'Patient', 'Phone', 'Tests', 'Total (INR)', 'Paid (INR)', 'To collect (INR)'],
      rows: (await fetchAllPages((request) => listInvoices(filter, request))).map((invoice) => [
        invoice.invoiceNumber,
        formatDateTime(invoice.createdAt),
        invoice.patientName,
        invoice.patientPhone,
        invoice.testsBilled,
        invoice.totalAmount,
        invoice.paidAmount,
        amountDueOf(invoice),
      ]),
    });

  return (
    <div aria-busy={isPlaceholderData} className="pb-2 aria-busy:opacity-50">
      {groups.map(({ title, isReady, invoices: groupedInvoices }) => (
        <MoneyGroup key={title} title={title} total={isWhole ? dueIn(groupedInvoices) : undefined}>
          {groupedInvoices.map((invoice) => (
            <MoneyRow
              key={invoice.id}
              name={invoice.patientName ?? 'Name not recorded'}
              detail={invoice.testsBilled}
              amount={amountDueOf(invoice)}
              side={describeSide(invoice)}
              onOpen={() => onOpen(invoice)}
              action={
                isReady ? (
                  <Button type="button" variant="outline" onClick={() => onTakePayment(invoice)} aria-label={`Take payment from ${invoice.patientName}`}>
                    Take payment
                  </Button>
                ) : (
                  <span />
                )
              }
            />
          ))}
        </MoneyGroup>
      ))}
      {total === 0 && <p className="px-5 py-10 text-center text-muted-foreground">{search ? 'Nothing found' : 'Nobody owes money'}</p>}
      <MoneyListFoot shownCount={invoices.length} total={total} isLoading={isFetching} onShowMore={() => setLimit(limit + BILLS_AT_ONCE)} onExport={exportBills} />
    </div>
  );
}
