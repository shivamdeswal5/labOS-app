'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { QueryErrorState } from '@/components/shared';
import { Button } from '@/components/ui/button';
import type { ExpenseFilter } from '@/features/billing/list-expenses/list-expenses.interface';
import { listExpenses } from '@/features/billing/list-expenses/list-expenses.service';
import { useListExpenses } from '@/features/billing/list-expenses/use-list-expenses';
import { EXPENSE_CATEGORY_LABELS, PAYMENT_METHOD_LABELS } from '@/lib/billing-labels';
import { exportToCsv } from '@/lib/csv-exporter';
import { formatDayMonth, formatMonthName, todayInIndia } from '@/lib/formatters';
import { fetchAllPages } from '@/lib/page';
import type { Period } from '../../cash-book.formatter';
import { MoneyListSkeleton } from '../billing/billing-skeleton';
import { MoneyGroup, MoneyRow } from '../money-row';
import { MoneyListFoot } from '../money-row/money-list-foot';

const EXPENSES_AT_ONCE = 100;

/** What the lab spent. Only the owner may see it. */
export function ExpenseList({ period, filter }: { period: Period; filter: ExpenseFilter }) {
  const [limit, setLimit] = useState(EXPENSES_AT_ONCE);
  const { data: page, error, refetch, isFetching, isPlaceholderData } = useListExpenses(filter, { page: 1, limit });

  if (error && !page) {
    return (
      <div className="p-5">
        <QueryErrorState title="The spending could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />
      </div>
    );
  }
  if (!page) return <MoneyListSkeleton />;

  const { data: expenses, total } = page;
  const title = filter.search ? 'All spending found' : period === 'DAY' ? 'Today' : formatMonthName(todayInIndia());

  const exportExpenses = async () =>
    exportToCsv({
      filename: `lab-spending-${todayInIndia()}`,
      headers: ['Date', 'Spent on', 'Kind', 'Paid to', 'Paid by', 'Amount (INR)'],
      rows: (await fetchAllPages((request) => listExpenses(filter, request))).map((expense) => [
        expense.expenseDate,
        expense.title,
        EXPENSE_CATEGORY_LABELS[expense.category],
        expense.vendor,
        PAYMENT_METHOD_LABELS[expense.paymentMethod],
        expense.amount,
      ]),
    });

  return (
    <div aria-busy={isPlaceholderData} className="pb-4 aria-busy:opacity-50">
      {total > 0 && (
        <MoneyGroup title={title} total={expenses.length === total ? expenses.reduce((sum, { amount }) => sum + amount, 0) : undefined}>
          {expenses.map((expense) => (
            <MoneyRow
              key={expense.id}
              name={expense.title}
              detail={[EXPENSE_CATEGORY_LABELS[expense.category], expense.vendor].filter(Boolean).join(', ')}
              amount={expense.amount}
              side={`${PAYMENT_METHOD_LABELS[expense.paymentMethod]}, ${formatDayMonth(expense.expenseDate)}`}
            />
          ))}
        </MoneyGroup>
      )}
      {total === 0 && (
        <p className="px-5 pt-10 pb-5 text-center text-muted-foreground">
          {filter.search ? 'Nothing found' : period === 'DAY' ? 'Nothing spent yet today' : 'Nothing spent yet this month'}
        </p>
      )}
      <div className="px-5 pt-3 sm:hidden">
        <Button asChild variant="outline" className="w-full">
          <Link href="/billing?new=spending">
            <Plus className="size-4.5" />
            Add spending
          </Link>
        </Button>
      </div>
      <MoneyListFoot shownCount={expenses.length} total={total} isLoading={isFetching} onShowMore={() => setLimit(limit + EXPENSES_AT_ONCE)} onExport={exportExpenses} />
    </div>
  );
}
