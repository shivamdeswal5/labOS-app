'use client';

import { ArrowDownToLine, TrendingDown } from 'lucide-react';
import { EmptyState, QueryErrorState, TablePagination, TableSkeleton } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { Select } from '@/components/ui/select';
import type { Expense } from '@/features/billing/billing.interface';
import { useListExpenses } from '@/features/billing/list-expenses/use-list-expenses';
import { useSearchParam } from '@/hooks/use-search-param';
import { useTablePage } from '@/hooks/use-table-page';
import { useURLState } from '@/hooks/use-url-state';
import { EXPENSE_CATEGORY_LABELS, EXPENSE_CATEGORY_OPTIONS, PAYMENT_METHOD_LABELS } from '@/lib/billing-labels';
import { exportToCsv } from '@/lib/csv-exporter';
import { todayInIndia } from '@/lib/formatters';
import { ExpenseForm } from './_components/expense-form';
import { ExpenseTable } from './_components/expense-table';

function exportExpenses(expenses: Expense[]) {
  exportToCsv({
    filename: `lab-expenses-${todayInIndia()}`,
    headers: ['Date', 'Spent on', 'Category', 'Paid to', 'Paid by', 'Amount (INR)'],
    rows: expenses.map((expense) => [
      expense.expenseDate,
      expense.title,
      EXPENSE_CATEGORY_LABELS[expense.category],
      expense.vendor,
      PAYMENT_METHOD_LABELS[expense.paymentMethod],
      expense.amount,
    ]),
  });
}

/** What the lab spends. Only the owner may see it. */
export function ExpensesTab() {
  const { data: expenses = [], isLoading, error, refetch, isFetching } = useListExpenses();
  const { getParam, setParams } = useURLState();
  const [search, setSearch] = useSearchParam();
  const category = getParam('category');
  const term = search.trim().toLowerCase();

  const matchingExpenses = expenses.filter(
    (expense) =>
      (!category || expense.category === category) &&
      [expense.title, expense.vendor].some((text) => (text ?? '').toLowerCase().includes(term)),
  );
  const visibleExpenses = useTablePage(matchingExpenses);

  return (
    <div className="space-y-4">
      <ExpenseForm />

      <div className="p-3 bg-card rounded-lg border border-border flex flex-wrap items-center gap-3 shadow-xs">
        <SearchInput
          value={search}
          onChange={setSearch}
          label="Search expenses"
          placeholder="Search by description or who was paid"
          className="flex-1 min-w-56 max-w-md"
        />
        <Select
          aria-label="Category"
          value={category}
          onChange={(event) => setParams({ category: event.target.value, page: null })}
          className="w-auto"
        >
          <option value="">All categories</option>
          {EXPENSE_CATEGORY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <Button
          type="button"
          variant="outline"
          onClick={() => exportExpenses(matchingExpenses)}
          disabled={matchingExpenses.length === 0}
          className="gap-1.5 text-xs sm:ml-auto"
        >
          <ArrowDownToLine className="w-3.5 h-3.5" />
          Export CSV
        </Button>
      </div>

      {error && <QueryErrorState title="The expenses could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />}
      {isLoading && <TableSkeleton columns={6} />}
      {!isLoading && matchingExpenses.length > 0 && (
        <>
          <ExpenseTable expenses={visibleExpenses} />
          <TablePagination totalCount={matchingExpenses.length} />
        </>
      )}
      {!isLoading && !error && matchingExpenses.length === 0 && (
        <EmptyState
          icon={TrendingDown}
          title={expenses.length === 0 ? 'No expenses yet' : 'No expense matches your search'}
          description={expenses.length === 0 ? 'Record the first one above.' : 'Change the search or the category.'}
        />
      )}
    </div>
  );
}
