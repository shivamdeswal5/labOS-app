import { PageHero } from '@/components/layout/page-hero';
import type { PaymentMethod } from '@/features/billing/billing.interface';
import type { DayReceipts } from '@/features/billing/get-cash-book/get-cash-book.interface';
import { formatCurrency, formatMonthName, todayInIndia } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { barsOf, receivedIn, type Period } from '../../cash-book.formatter';

interface BillingHeroProps {
  receipts: DayReceipts[];
  period: Period;
  onPeriodChange: (period: Period) => void;
}

const METHOD_CLASSES: Record<PaymentMethod, string> = {
  CASH: 'bg-mint',
  UPI: 'bg-[#4fa3ab]',
  CARD: 'bg-[#e3f4f2]',
  NET_BANKING: 'bg-amber',
  OTHER: 'bg-[#8ba0a4]',
};
const TALLEST_BAR_PX = 112;

/** What came in today or this month, how it was paid, and how that compares with the days before. */
export function BillingHero({ receipts, period, onPeriodChange }: BillingHeroProps) {
  const today = todayInIndia();
  const month = formatMonthName(today);
  const { total, byMethod } = receivedIn(period, receipts, today);
  const bars = barsOf(period, receipts, today);
  const highest = Math.max(1, ...bars.map(({ amount }) => amount));
  const periods: { value: Period; label: string }[] = [
    { value: 'DAY', label: 'Today' },
    { value: 'MONTH', label: month },
  ];

  return (
    <PageHero className="sm:pb-22">
      <div className="sm:flex sm:items-end sm:justify-between sm:gap-x-14">
        <div className="min-w-0 flex-1 sm:max-w-xl">
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-semibold sm:sr-only">Billing</h1>
            <div role="group" aria-label="Period" className="flex gap-1 rounded-[14px] bg-white/10 p-1">
              {periods.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={value === period}
                  onClick={() => onPeriodChange(value)}
                  className="min-h-10 rounded-[10px] px-4 text-[#cfe4e6] hover:text-white aria-pressed:bg-mint aria-pressed:font-semibold aria-pressed:text-deep"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-2.5 sm:mt-6 sm:gap-x-3">
            <span className="text-[44px] leading-none font-medium tracking-[-0.045em] sm:text-[88px] sm:leading-[.95]">{formatCurrency(total)}</span>
            <span className="text-lg font-medium tracking-tight sm:text-2xl">received {period === 'DAY' ? 'today' : `in ${month}`}</span>
          </p>
          {total > 0 && (
            <div aria-hidden className="hidden h-3 gap-0.75 sm:mt-6 sm:flex">
              {byMethod
                .filter(({ amount }) => amount > 0)
                .map(({ method, amount }) => (
                  <i key={method} className={cn('min-w-1 rounded', METHOD_CLASSES[method])} style={{ flex: `${amount} 1 0` }} />
                ))}
            </div>
          )}
          <dl className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 max-sm:text-sm sm:mt-3.5 sm:gap-x-7">
            {byMethod.map(({ method, label, amount }) => (
              <div key={method} className="flex items-center gap-2">
                <dt className="flex items-center gap-2 text-deep-muted">
                  <i aria-hidden className={cn('size-2.5 rounded-[3px] sm:size-3', METHOD_CLASSES[method])} />
                  {label}
                </dt>
                <dd className="font-semibold">{formatCurrency(amount)}</dd>
              </div>
            ))}
          </dl>
        </div>
        <figure className="hidden min-w-0 flex-1 md:block lg:max-w-2xl">
          <figcaption className="mb-3 text-deep-muted">{period === 'DAY' ? 'Received in the last 7 days' : 'Received week by week'}</figcaption>
          <div className="flex h-43 items-end gap-2.5">
            {bars.map(({ label, amount }, index) => {
              const isNow = index === bars.length - 1;
              return (
                <div key={label} className={cn('flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5 text-sm whitespace-nowrap', isNow && 'font-semibold')}>
                  <span>{formatCurrency(amount)}</span>
                  <i
                    aria-hidden
                    className={cn('block w-full max-w-16 rounded-t-lg rounded-b-[3px]', isNow ? 'bg-mint' : 'bg-[#1f5a62]')}
                    style={{ height: Math.max(3, Math.round((amount / highest) * TALLEST_BAR_PX)) }}
                  />
                  <span className="text-deep-muted">{label}</span>
                </div>
              );
            })}
          </div>
        </figure>
      </div>
    </PageHero>
  );
}
