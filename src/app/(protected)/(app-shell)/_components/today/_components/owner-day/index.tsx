import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useGetDaySummary } from '@/features/billing/get-day-summary/use-get-day-summary';
import { formatCurrency } from '@/lib/formatters';

/** The day in one row, for the owner only: the money and what else is going on. Each number opens its page. */
export function OwnerDay() {
  const { data: day, error, refetch, isFetching } = useGetDaySummary();

  if (!day) {
    return (
      <div className="flex min-h-11 items-center gap-3 border-t border-white/15 pt-3 text-deep-muted">
        {error ? (
          <>
            <p role="alert">The money of today could not be loaded.</p>
            <Button type="button" variant="onDeep" size="sm" onClick={() => refetch()} disabled={isFetching}>
              Try again
            </Button>
          </>
        ) : (
          <p role="status">Loading the money of today…</p>
        )}
      </div>
    );
  }

  const { receivedToday, toCollect, patientsToday, visitsLeft, sentOutWaiting } = day;
  const figures = [
    { value: formatCurrency(receivedToday), label: 'received today', href: '/billing?show=received' },
    { value: formatCurrency(toCollect), label: 'to collect', href: '/billing' },
    { value: patientsToday, label: patientsToday === 1 ? 'patient today' : 'patients today', href: '/patients' },
    // Many labs have neither, so these stand here only when something waits.
    visitsLeft > 0 && { value: visitsLeft, label: visitsLeft === 1 ? 'home visit left' : 'home visits left', href: '/collections' },
    sentOutWaiting > 0 && { value: sentOutWaiting, label: sentOutWaiting === 1 ? 'sent-out test waiting' : 'sent-out tests waiting', href: '/panels?show=sent' },
  ].filter((figure) => figure !== false);

  return (
    <ul aria-label="Your lab today" className="flex flex-wrap gap-x-5 border-t border-white/15 pt-1.5 sm:gap-x-8 sm:pt-3">
      {figures.map(({ value, label, href }) => (
        <li key={label}>
          <Link href={href} className="flex min-h-10 items-center gap-1.5 text-deep-muted hover:text-white hover:underline sm:min-h-8">
            <span className="font-semibold text-white">{value}</span>
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
