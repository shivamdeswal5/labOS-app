import { describe, expect, it } from 'vitest';
import type { Invoice } from '@/features/billing/billing.interface';
import { describeBalance, toBillMessage } from './bill-drawer.formatter';

const bill = (changes: Partial<Invoice>): Invoice => ({
  id: 'b-1',
  invoiceNumber: 'INV-1',
  patientId: 'p-1',
  patientName: 'Asha',
  patientMrn: null,
  reportId: 'r-1',
  isReportSigned: true,
  testsBilled: 'CBC',
  subtotal: 500,
  discount: 0,
  totalAmount: 500,
  paidAmount: 0,
  paymentStatus: 'UNPAID',
  createdAt: '2026-12-24T06:00:00Z',
  items: [],
  payments: [],
  ...changes,
});
const payment = (amount: number) => ({ id: String(amount), amount, paymentMethod: 'CASH' as const, paidAt: '2026-12-24T06:00:00Z', note: null });

describe('a bill in words', () => {
  it.each([
    ['waits for the report', { isReportSigned: false }, '₹500 to collect after the report'],
    ['a part was paid', { paidAmount: 200, paymentStatus: 'PARTIALLY_PAID' as const }, '₹300 to collect'],
    ['all was paid', { paidAmount: 500, paymentStatus: 'PAID' as const }, 'Paid in full'],
    ['money was given back', { paidAmount: 300, paymentStatus: 'REFUNDED' as const, payments: [payment(500), payment(-200)] }, '₹200 given back'],
  ])('%s', (_, changes, text) => expect(describeBalance(bill(changes))).toBe(text));

  it('never asks a patient for money that was given back', () => {
    const message = toBillMessage(bill({ paidAmount: 0, paymentStatus: 'REFUNDED', payments: [payment(500), payment(-500)] }), 'Sunrise');
    expect(message).toBe('Hello Asha, your bill at Sunrise is ₹500. We gave ₹500 back.');
  });
});
