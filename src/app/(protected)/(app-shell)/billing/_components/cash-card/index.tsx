'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SumList } from '@/components/ui/sum-list';
import type { CashBook } from '@/features/billing/get-cash-book/get-cash-book.interface';
import { formatTime } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { describeDifference, isMatching } from '../../cash-book.formatter';
import { CountCashDrawer } from './_components/count-cash-drawer';

/** What should be in the cash drawer now, and what was found at the last count. */
export function CashCard({ cashBook: { drawer, countedToday } }: { cashBook: CashBook }) {
  const [isCounting, setIsCounting] = useState(false);
  return (
    <section className="rounded-[20px] bg-card p-5 shadow-raised sm:px-6 sm:shadow-sheet">
      <h2 className="mb-3.5 text-xl font-semibold tracking-tight">Cash drawer</h2>
      <SumList
        lines={[
          { label: 'This morning', amount: drawer.openingAmount },
          { label: 'Received', amount: drawer.received },
          { label: 'Spent', amount: -drawer.spent },
          { label: 'Should be there', amount: drawer.expectedAmount, isTotal: true },
        ]}
      />
      {countedToday && (
        <p role="status" className={cn('mt-4 rounded-[14px] px-4 py-3', isMatching(countedToday) ? 'bg-chosen text-chosen-foreground' : 'bg-caution-wash text-caution')}>
          <b className="font-semibold">{describeDifference(countedToday.countedAmount, countedToday.expectedAmount)}</b> Counted at {formatTime(countedToday.countedAt)}
          {countedToday.countedByName && ` by ${countedToday.countedByName}`}.
        </p>
      )}
      <Button type="button" variant={countedToday ? 'outline' : 'default'} onClick={() => setIsCounting(true)} className="mt-4 w-full">
        {countedToday ? 'Count again' : 'Count the cash'}
      </Button>
      {isCounting && <CountCashDrawer drawer={drawer} onClose={() => setIsCounting(false)} />}
    </section>
  );
}
