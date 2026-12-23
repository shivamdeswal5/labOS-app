import { describe, expect, it } from 'vitest';
import { toIncomeStatementRows } from './income-statement.formatter';

describe('toIncomeStatementRows', () => {
  it('shows unpaid bills as unpaid, and only the expenses that were recorded', () => {
    const rows = toIncomeStatementRows({
      totalRevenue: 1419,
      totalPaid: 300,
      totalPending: 1119,
      totalExpenses: 100,
      netCashFlow: 200,
      invoicesCount: 3,
      expensesCount: 1,
      collectionsByMethod: { CASH: 300 },
      expensesByCategory: { RENT: 100 },
    });

    expect(rows.map((row) => [row.label, row.amount])).toEqual([
      ['Billed to patients, after discounts', 1419],
      ['Not paid yet', 1119],
      ['Collected from these bills', 300],
      ['Rent', 100],
      ['Total expenses', 100],
      ['Collected minus expenses', 200],
    ]);
  });
});
