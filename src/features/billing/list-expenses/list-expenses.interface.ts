import type { ExpenseCategory } from '../billing.interface';

export interface ExpenseFilter {
  /** Matches what the money was spent on, or who was paid. */
  search?: string;
  category?: ExpenseCategory;
  /** The first day, "2026-12-01". */
  startDate?: string;
}
