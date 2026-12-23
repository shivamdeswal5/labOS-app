export interface FinancialSummary {
  totalRevenue: number;
  totalPaid: number;
  totalPending: number;
  totalExpenses: number;
  /** Money received minus expenses. */
  netCashFlow: number;
  invoicesCount: number;
  expensesCount: number;
  collectionsByMethod: Record<string, number>;
  expensesByCategory: Record<string, number>;
}
