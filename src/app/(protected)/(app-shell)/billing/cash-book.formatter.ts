import type { PaymentMethod } from '@/features/billing/billing.interface';
import type { CashCount, DayReceipts } from '@/features/billing/get-cash-book/get-cash-book.interface';
import { PAYMENT_METHOD_OPTIONS } from '@/lib/billing-labels';
import { formatCurrency } from '@/lib/formatters';

export type Period = 'DAY' | 'MONTH';

export interface ReceiptBar {
  label: string;
  amount: number;
}

const DAY_MS = 86_400_000;
const DAYS_IN_CHART = 7;
/** Shown also when nothing came in that way. */
const USUAL_METHODS: PaymentMethod[] = ['CASH', 'UPI', 'CARD'];

/** Added in paise, so the total has no stray decimals. */
const sumOf = (receipts: DayReceipts[]) => receipts.reduce((sum, { amount }) => sum + Math.round(amount * 100), 0) / 100;

/** `today` is the calendar day at the lab, "2026-12-24". */
export const firstDayOf = (period: Period, today: string): string => (period === 'DAY' ? today : `${today.slice(0, 7)}-01`);

export function receivedIn(period: Period, receipts: DayReceipts[], today: string) {
  const inPeriod = receipts.filter(({ date }) => date >= firstDayOf(period, today));
  const byMethod = PAYMENT_METHOD_OPTIONS.map(({ value, label }) => ({
    method: value,
    label,
    amount: sumOf(inPeriod.filter(({ paymentMethod }) => paymentMethod === value)),
  })).filter(({ method, amount }) => amount !== 0 || USUAL_METHODS.includes(method));
  return { total: sumOf(inPeriod), byMethod };
}

/** The last 7 days one by one, or this month in weeks. The last bar is the one still growing. */
export function barsOf(period: Period, receipts: DayReceipts[], today: string): ReceiptBar[] {
  const between = (from: string, to: string) => sumOf(receipts.filter(({ date }) => date >= from && date <= to));
  if (period === 'DAY') {
    return Array.from({ length: DAYS_IN_CHART }, (_, index) => {
      const date = new Date(Date.parse(today) - (DAYS_IN_CHART - 1 - index) * DAY_MS);
      const day = date.toISOString().slice(0, 10);
      return { label: day === today ? 'Today' : date.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' }), amount: between(day, day) };
    });
  }
  const lastDay = Number(today.slice(8));
  return Array.from({ length: Math.ceil(lastDay / 7) }, (_, week) => {
    const [from, to] = [week * 7 + 1, Math.min(week * 7 + 7, lastDay)];
    const dateOf = (day: number) => `${today.slice(0, 8)}${String(day).padStart(2, '0')}`;
    return { label: from === to ? `${from}` : `${from} to ${to}`, amount: between(dateOf(from), dateOf(to)) };
  });
}

export function describeDifference(counted: number, expected: number): string {
  const difference = Math.round((counted - expected) * 100) / 100;
  if (difference === 0) return 'The cash matches.';
  return difference < 0 ? `${formatCurrency(-difference)} is missing.` : `${formatCurrency(difference)} too much.`;
}

export const isMatching = ({ countedAmount, expectedAmount }: CashCount): boolean => countedAmount === expectedAmount;
