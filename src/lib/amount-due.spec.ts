import { describe, expect, it } from 'vitest';
import { amountDueOf } from './amount-due';

describe('amountDueOf', () => {
  it('takes the advance off, also when the backend sends text', () => {
    expect(amountDueOf({ totalAmount: '600.00', paidAmount: '200.00', paymentStatus: 'PARTIALLY_PAID' })).toBe(400);
  });

  it('is nothing for a refunded or overpaid bill', () => {
    expect(amountDueOf({ totalAmount: 600, paidAmount: 0, paymentStatus: 'REFUNDED' })).toBe(0);
    expect(amountDueOf({ totalAmount: 600, paidAmount: 700, paymentStatus: 'PAID' })).toBe(0);
  });
});
