import type { SumLine } from '@/components/ui/sum-list';
import type { Invoice } from '@/features/billing/billing.interface';
import { amountDueOf } from '@/lib/amount-due';
import { PAYMENT_METHOD_LABELS } from '@/lib/billing-labels';
import { formatCurrency, formatMoment } from '@/lib/formatters';

export const toBillLines = ({ items, discount, totalAmount }: Invoice): SumLine[] => [
  ...items.map(({ id, description, quantity, total }) => ({ key: id, label: quantity > 1 ? `${description}, ${quantity} times` : description, amount: total })),
  ...(discount > 0 ? [{ label: 'Discount', amount: -discount }] : []),
  { label: 'Total', amount: totalAmount, isTotal: true },
];

export const toPaymentLines = ({ payments }: Invoice): SumLine[] =>
  payments.map(({ id, amount, paymentMethod, paidAt, note }) => ({
    key: id,
    label: `${amount < 0 ? 'Given back, ' : ''}${PAYMENT_METHOD_LABELS[paymentMethod]}, ${formatMoment(paidAt)}${note ? `. ${note}` : ''}`,
    amount,
  }));

const givenBack = ({ payments }: Invoice) => payments.reduce((sum, { amount }) => (amount < 0 ? sum - amount : sum), 0);

export function describeBalance(invoice: Invoice): string {
  if (invoice.paymentStatus === 'REFUNDED') return `${formatCurrency(givenBack(invoice))} given back`;
  const due = amountDueOf(invoice);
  if (due === 0) return 'Paid in full';
  return `${formatCurrency(due)} to collect${invoice.reportId && !invoice.isReportSigned ? ' after the report' : ''}`;
}

export function toBillMessage(invoice: Invoice, labName = 'the lab'): string {
  const start = `Hello ${invoice.patientName ?? ''}, your bill at ${labName} is ${formatCurrency(invoice.totalAmount)}.`.replace(' ,', ',');
  if (invoice.paymentStatus === 'REFUNDED') return `${start} We gave ${formatCurrency(givenBack(invoice))} back.`;
  const due = amountDueOf(invoice);
  return due > 0 ? `${start} ${formatCurrency(due)} is left to pay.` : `${start} It is paid in full. Thank you.`;
}
