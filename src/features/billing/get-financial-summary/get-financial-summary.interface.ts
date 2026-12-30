export interface FinancialSummary {
  /** Billed in the period, after discounts. */
  totalRevenue: number;
  /** Money received in the period, also for older bills. */
  totalPaid: number;
  /** Still to be paid on the bills of the period. */
  totalPending: number;
  totalExpenses: number;
  /** Money received minus expenses. */
  netCashFlow: number;
  invoicesCount: number;
  expensesCount: number;
  collectionsByMethod: Record<string, number>;
  expensesByCategory: Record<string, number>;
}
