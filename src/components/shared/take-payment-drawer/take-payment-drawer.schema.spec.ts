import { expect, it } from 'vitest';
import { takePaymentSchema } from './take-payment-drawer.schema';

const messageFor = (amount: number | undefined) =>
  takePaymentSchema(300).safeParse({ amount, paymentMethod: 'CASH', notes: '' }).error?.issues[0].message;

it('takes a part or all of what is due, and never more', () => {
  expect(messageFor(100)).toBeUndefined();
  expect(messageFor(300)).toBeUndefined();
  expect(messageFor(301)).toBe('Only ₹300 is left to pay');
  expect(messageFor(0)).toBe('The amount must be more than ₹0');
  expect(messageFor(undefined)).toBe('Enter the amount');
});
