import type { SumLine } from '@/components/ui/sum-list';
import type { FinancialSummary } from '@/features/billing/get-financial-summary/get-financial-summary.interface';
import { EXPENSE_CATEGORY_LABELS } from '@/lib/billing-labels';

/** What was billed and what was received are two things: a payment counts on the day it is made, also for an older bill. */
export function toIncomeStatementRows(summary: FinancialSummary): SumLine[] {
  const expenses = Object.entries(EXPENSE_CATEGORY_LABELS)
    .map(([category, label]) => ({ label, amount: summary.expensesByCategory[category] ?? 0 }))
    .filter((row) => row.amount !== 0);

  return [
    { label: 'Billed to patients, after discounts', amount: summary.totalRevenue },
    { label: 'Of these bills, not paid yet', amount: summary.totalPending },
    { label: 'Received this month, also for older bills', amount: summary.totalPaid, isTotal: true },
    ...expenses,
    { label: 'Spent in all', amount: summary.totalExpenses, isTotal: true },
    { label: 'Left after spending', amount: summary.netCashFlow, isTotal: true },
  ];
}
