import { describe, expect, it } from 'vitest';
import { toIncomeStatementRows } from './income-statement.formatter';

describe('toIncomeStatementRows', () => {
  it('keeps billed and received apart, and shows only the expenses that were recorded', () => {
    const rows = toIncomeStatementRows({
      totalRevenue: 1419,
      totalPaid: 500,
      totalPending: 1119,
      totalExpenses: 100,
      netCashFlow: 400,
      invoicesCount: 3,
      expensesCount: 1,
      collectionsByMethod: { CASH: 500 },
      expensesByCategory: { RENT: 100 },
    });

    expect(rows.map((row) => [row.label, row.amount])).toEqual([
      ['Billed to patients, after discounts', 1419],
      ['Of these bills, not paid yet', 1119],
      ['Received this month, also for older bills', 500],
      ['Rent', 100],
      ['Spent in all', 100],
      ['Left after spending', 400],
    ]);
  });
});
