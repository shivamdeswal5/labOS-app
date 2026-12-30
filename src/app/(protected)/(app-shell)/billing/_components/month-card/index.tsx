'use client';

import { useState } from 'react';
import { QueryErrorState } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { Skeleton } from '@/components/ui/skeleton';
import { SumList } from '@/components/ui/sum-list';
import { useGetFinancialSummary } from '@/features/billing/get-financial-summary/use-get-financial-summary';
import { formatMonthName, todayInIndia } from '@/lib/formatters';
import { IncomeStatement } from './_components/income-statement';

/** What is left of this month's money after spending. Only the owner sees it. */
export function MonthCard() {
  const [isOpen, setIsOpen] = useState(false);
  const { data: summary, error, refetch, isFetching } = useGetFinancialSummary();
  const month = formatMonthName(todayInIndia());

  return (
    <section className="rounded-[20px] bg-card p-5 shadow-raised sm:px-6 sm:shadow-sheet">
      <h2 className="mb-3.5 text-xl font-semibold tracking-tight">{month} so far</h2>
      {summary ? (
        <>
          <SumList
            lines={[
              { label: 'Received', amount: summary.totalPaid },
              { label: 'Spent', amount: -summary.totalExpenses },
              { label: 'Left after spending', amount: summary.netCashFlow, isTotal: true },
            ]}
          />
          <Button type="button" variant="link" onClick={() => setIsOpen(true)} className="mt-2 px-0">
            Where the money went
          </Button>
          <Drawer isOpen={isOpen} onClose={() => setIsOpen(false)} title={`${month} so far`} isFullOnPhone>
            <IncomeStatement summary={summary} />
          </Drawer>
        </>
      ) : error ? (
        <QueryErrorState title="This month could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />
      ) : (
        <div role="status" aria-label="Loading this month" className="space-y-3.5">
          <Skeleton />
          <Skeleton />
          <Skeleton className="h-7" />
        </div>
      )}
    </section>
  );
}
