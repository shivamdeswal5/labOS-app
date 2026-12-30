'use client';

import { useState } from 'react';
import { QueryErrorState } from '@/components/shared';
import type { ListedPayment, PaymentFilter } from '@/features/billing/list-payments/list-payments.interface';
import { listPayments } from '@/features/billing/list-payments/list-payments.service';
import { useListPayments } from '@/features/billing/list-payments/use-list-payments';
import { PAYMENT_METHOD_LABELS } from '@/lib/billing-labels';
import { exportToCsv } from '@/lib/csv-exporter';
import { formatDateTime, formatMoment, formatMonthName, todayInIndia } from '@/lib/formatters';
import { fetchAllPages } from '@/lib/page';
import type { Period } from '../../cash-book.formatter';
import { MoneyListSkeleton } from '../billing/billing-skeleton';
import { MoneyGroup, MoneyRow } from '../money-row';
import { MoneyListFoot } from '../money-row/money-list-foot';

const PAYMENTS_AT_ONCE = 100;

interface PaymentListProps {
  period: Period;
  filter: PaymentFilter;
  onOpen: (invoiceId: string) => void;
}

const describeSide = ({ amount, amountDue, paymentMethod, paidAt }: ListedPayment) =>
  [amount < 0 && 'Given back', PAYMENT_METHOD_LABELS[paymentMethod] + (amount > 0 && amountDue > 0 ? ' (part)' : ''), formatMoment(paidAt)].filter(Boolean).join(', ');

/** Every payment, and money given back. */
export function PaymentList({ period, filter, onOpen }: PaymentListProps) {
  const [limit, setLimit] = useState(PAYMENTS_AT_ONCE);
  const { data: page, error, refetch, isFetching, isPlaceholderData } = useListPayments(filter, { page: 1, limit });

  if (error && !page) {
    return (
      <div className="p-5">
        <QueryErrorState title="The payments could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />
      </div>
    );
  }
  if (!page) return <MoneyListSkeleton />;

  const { data: payments, total } = page;
  const title = filter.search ? 'All payments found' : period === 'DAY' ? 'Today' : formatMonthName(todayInIndia());

  const exportPayments = async () =>
    exportToCsv({
      filename: `payments-${todayInIndia()}`,
      headers: ['Paid on', 'Patient', 'Tests', 'Amount (INR)', 'Paid by', 'Taken by', 'Note'],
      rows: (await fetchAllPages((request) => listPayments(filter, request))).map((payment) => [
        formatDateTime(payment.paidAt),
        payment.patientName,
        payment.testsBilled,
        payment.amount,
        PAYMENT_METHOD_LABELS[payment.paymentMethod],
        payment.takenByName,
        payment.note,
      ]),
    });

  return (
    <div aria-busy={isPlaceholderData} className="pb-2 aria-busy:opacity-50">
      {total > 0 && (
        <MoneyGroup title={title} total={payments.length === total ? payments.reduce((sum, { amount }) => sum + amount, 0) : undefined}>
          {payments.map((payment) => (
            <MoneyRow
              key={payment.id}
              name={payment.patientName ?? 'Name not recorded'}
              detail={payment.testsBilled}
              amount={payment.amount}
              side={describeSide(payment)}
              onOpen={() => onOpen(payment.invoiceId)}
            />
          ))}
        </MoneyGroup>
      )}
      {total === 0 && (
        <p className="px-5 py-10 text-center text-muted-foreground">
          {filter.search ? 'Nothing found' : period === 'DAY' ? 'Nothing received yet today' : 'Nothing received yet this month'}
        </p>
      )}
      <MoneyListFoot shownCount={payments.length} total={total} isLoading={isFetching} onShowMore={() => setLimit(limit + PAYMENTS_AT_ONCE)} onExport={exportPayments} />
    </div>
  );
}
