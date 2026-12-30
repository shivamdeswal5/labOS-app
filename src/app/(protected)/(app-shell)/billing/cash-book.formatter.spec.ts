import { describe, expect, it } from 'vitest';
import type { DayReceipts } from '@/features/billing/get-cash-book/get-cash-book.interface';
import { barsOf, describeDifference, receivedIn } from './cash-book.formatter';

const TODAY = '2026-12-10';
const receipts: DayReceipts[] = [
  { date: '2026-11-30', paymentMethod: 'CASH', amount: 900 },
  { date: '2026-12-01', paymentMethod: 'NET_BANKING', amount: 50 },
  { date: '2026-12-08', paymentMethod: 'UPI', amount: 0.1 },
  { date: TODAY, paymentMethod: 'UPI', amount: 0.2 },
  { date: TODAY, paymentMethod: 'CASH', amount: -200 },
];

describe('money received', () => {
  it('counts only the period, takes off what was given back, and adds in paise', () => {
    expect(receivedIn('DAY', receipts, TODAY).total).toBe(-199.8);
    const month = receivedIn('MONTH', receipts, TODAY);
    expect(month.total).toBe(-149.7);
    expect(month.byMethod.find(({ method }) => method === 'UPI')?.amount).toBe(0.3);
  });

  it('always names cash, UPI and card, and another way only when it was used', () => {
    expect(receivedIn('DAY', [], TODAY).byMethod.map(({ method }) => method).sort()).toEqual(['CARD', 'CASH', 'UPI']);
    expect(receivedIn('MONTH', receipts, TODAY).byMethod.map(({ method }) => method)).toContain('NET_BANKING');
  });

  it('shows the last seven days, ending today', () => {
    const bars = barsOf('DAY', receipts, TODAY);
    expect(bars).toHaveLength(7);
    expect(bars.at(-1)).toEqual({ label: 'Today', amount: -199.8 });
    expect(bars[4]).toEqual({ label: 'Tue', amount: 0.1 });
  });

  it('shows the month in weeks, up to today', () => {
    expect(barsOf('MONTH', receipts, TODAY)).toEqual([
      { label: '1 to 7', amount: 50 },
      { label: '8 to 10', amount: -199.7 },
    ]);
    expect(barsOf('MONTH', [], '2026-12-08').at(-1)?.label).toBe('8');
  });
});

it.each([
  [1000, 1000, 'The cash matches.'],
  [950, 1000, '₹50 is missing.'],
  [1000.3, 1000.1, '₹0.20 too much.'],
])('%s counted where %s should be: %s', (counted, expected, text) => expect(describeDifference(counted, expected)).toBe(text));
