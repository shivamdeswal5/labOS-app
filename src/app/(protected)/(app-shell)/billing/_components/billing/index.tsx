'use client';

import { useState } from 'react';
import { PageHero } from '@/components/layout/page-hero';
import { WorkSheet } from '@/components/layout/work-sheet';
import { QueryErrorState } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import type { Invoice } from '@/features/billing/billing.interface';
import { useGetCashBook } from '@/features/billing/get-cash-book/use-get-cash-book';
import { useRBAC } from '@/hooks/use-rbac';
import { useSearchParam } from '@/hooks/use-search-param';
import { useURLState } from '@/hooks/use-url-state';
import { todayInIndia } from '@/lib/formatters';
import { firstDayOf, type Period } from '../../cash-book.formatter';
import { BillDrawer } from '../bill-drawer';
import { BillingHero } from '../billing-hero';
import { CashCard } from '../cash-card';
import { DueBills } from '../due-bills';
import { ExpenseDrawer } from '../expense-drawer';
import { ExpenseList } from '../expense-list';
import { MonthCard } from '../month-card';
import { NewInvoiceModal } from '../new-invoice-modal';
import { PaymentList } from '../payment-list';
import { BillingSkeleton } from './billing-skeleton';

type MoneyTab = 'due' | 'received' | 'spent';

/** Which bill is open, and whether to go straight to taking the payment. */
interface OpenBill {
  id: string;
  listed?: Invoice;
  isPaying?: boolean;
  warning?: string;
}

/** What came in, who still has to pay, and what should be in the cash drawer. The period, tab and search live in the URL. */
export function Billing() {
  const { can } = useRBAC();
  const { getParam, setParams } = useURLState();
  const [searchText, setSearchText, urlSearch] = useSearchParam();
  const search = urlSearch.trim() || undefined;
  const [openBill, setOpenBill] = useState<OpenBill | null>(null);
  const [isBilling, setIsBilling] = useState(false);
  const { data: cashBook, isLoading, error, refetch, isFetching } = useGetCashBook();

  const canSeeSpending = can('BILLING:EXPENSES_VIEW');
  const tabs: { value: MoneyTab; label: string }[] = [
    { value: 'due', label: 'To collect' },
    { value: 'received', label: 'Received' },
    ...(canSeeSpending ? [{ value: 'spent' as const, label: 'Spent' }] : []),
  ];
  const tab = tabs.find(({ value }) => value === getParam('show'))?.value ?? 'due';
  const period: Period = getParam('period') === 'month' ? 'MONTH' : 'DAY';
  const startDate = firstDayOf(period, todayInIndia());

  if (isLoading) return <BillingSkeleton onRetry={refetch} />;

  return (
    <>
      {cashBook ? (
        <BillingHero receipts={cashBook.receipts} period={period} onPeriodChange={(next) => setParams({ period: next === 'MONTH' ? 'month' : null })} />
      ) : (
        <PageHero>
          <h1 className="text-[36px] leading-tight font-medium tracking-tight">Billing</h1>
        </PageHero>
      )}
      <div className="flex flex-1 flex-col sm:mx-6 sm:-mt-15 sm:mb-8 sm:flex-none lg:grid lg:grid-cols-[minmax(0,1fr)_21.25rem] lg:items-start lg:gap-5">
        <WorkSheet aria-label="Bills and spending" className="sm:mx-0 sm:mt-0 sm:mb-0">
          <div className="flex flex-col gap-3 px-3.5 pt-3.5 pb-1 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:pt-5">
            <SegmentedTabs label="Show" tabs={tabs} value={tab} onChange={(next) => setParams({ show: next === 'due' ? null : next, search: null })} className="max-sm:w-full" />
            <SearchInput
              value={searchText}
              onChange={setSearchText}
              label={tab === 'spent' ? 'Search spending' : 'Search bills'}
              placeholder={tab === 'spent' ? 'What it was for, or who was paid' : 'Name, phone or report number'}
              className="sm:w-80"
            />
          </div>
          {error && !cashBook && (
            <div className="px-5 pt-3">
              <QueryErrorState title="What was received could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />
            </div>
          )}
          {tab === 'due' && (
            <DueBills
              search={search}
              onOpen={(invoice) => setOpenBill({ id: invoice.id, listed: invoice })}
              onTakePayment={(invoice) => setOpenBill({ id: invoice.id, listed: invoice, isPaying: true })}
            />
          )}
          {/* A search looks through every payment ever made: an old bill is what people search for. */}
          {tab === 'received' && <PaymentList period={period} filter={search ? { search } : { startDate }} onOpen={(id) => setOpenBill({ id })} />}
          {tab === 'spent' && <ExpenseList period={period} filter={search ? { search } : { startDate }} />}
          {tab !== 'spent' && (
            <p className="px-5 pt-2 pb-5 sm:px-7">
              <Button type="button" variant="link" onClick={() => setIsBilling(true)} className="px-0">
                Make a bill without a sample
              </Button>
            </p>
          )}
        </WorkSheet>
        <aside aria-label="Cash and this month" className="space-y-3 bg-card px-4 pb-6 sm:mt-5 sm:space-y-5 sm:bg-transparent sm:p-0 lg:mt-0">
          {cashBook && <CashCard cashBook={cashBook} />}
          {can('BILLING:PNL_VIEW') && <MonthCard />}
        </aside>
      </div>

      {openBill && (
        <BillDrawer
          key={openBill.id}
          invoiceId={openBill.id}
          listed={openBill.listed}
          startsWithPayment={openBill.isPaying}
          warning={openBill.warning}
          onClose={() => setOpenBill(null)}
        />
      )}
      {getParam('new') === 'spending' && canSeeSpending && (
        <ExpenseDrawer onClose={() => setParams({ new: null })} onSaved={() => setParams({ new: null, show: 'spent', search: null })} />
      )}
      {isBilling && (
        <NewInvoiceModal
          onClose={() => setIsBilling(false)}
          onCreated={() => setIsBilling(false)}
          onPaid={(invoice) => {
            setIsBilling(false);
            setOpenBill({ id: invoice.id, listed: invoice });
          }}
          onPaymentFailed={(invoice, reason) => {
            setIsBilling(false);
            setOpenBill({
              id: invoice.id,
              isPaying: true,
              warning: `Bill ${invoice.invoiceNumber} was created. ${reason} Take the payment here if it is still open; do not create the bill again.`,
            });
          }}
        />
      )}
    </>
  );
}
