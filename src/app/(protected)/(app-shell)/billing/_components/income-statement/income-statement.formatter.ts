import type { FinancialSummary } from '@/features/billing/get-financial-summary/get-financial-summary.interface';
import { EXPENSE_CATEGORY_LABELS } from '@/lib/billing-labels';

export interface IncomeStatementRow {
  label: string;
  amount: number;
  isTotal?: boolean;
}

/** Unpaid bills are shown as unpaid: they are neither a discount nor money received. */
export function toIncomeStatementRows(summary: FinancialSummary): IncomeStatementRow[] {
  const expenses = Object.entries(EXPENSE_CATEGORY_LABELS)
    .map(([category, label]) => ({ label, amount: summary.expensesByCategory[category] ?? 0 }))
    .filter((row) => row.amount !== 0);

  return [
    { label: 'Billed to patients, after discounts', amount: summary.totalRevenue },
    { label: 'Not paid yet', amount: summary.totalPending },
    { label: 'Collected from these bills', amount: summary.totalPaid, isTotal: true },
    ...expenses,
    { label: 'Total expenses', amount: summary.totalExpenses, isTotal: true },
    { label: 'Collected minus expenses', amount: summary.netCashFlow, isTotal: true },
  ];
}
