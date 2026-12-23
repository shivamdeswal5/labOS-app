import type { Expense } from '@/features/billing/billing.interface';
import { EXPENSE_CATEGORY_LABELS, PAYMENT_METHOD_LABELS } from '@/lib/billing-labels';
import { formatCurrency, formatDate } from '@/lib/formatters';

const COLUMNS = ['Date', 'Spent on', 'Category', 'Paid to', 'Paid by', 'Amount'];

/** A table on wide screens, cards on phones. */
export function ExpenseTable({ expenses }: { expenses: Expense[] }) {
  return (
    <>
      <div className="hidden md:block bg-card rounded-lg border border-border overflow-x-auto shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/50 border-b border-border text-muted-foreground">
            <tr>
              {COLUMNS.map((column) => (
                <th key={column} className="py-2.5 px-3 font-semibold">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {expenses.map((expense) => (
              <tr key={expense.id} className="hover:bg-muted/30">
                <td className="py-3 px-3 text-muted-foreground whitespace-nowrap">{formatDate(expense.expenseDate)}</td>
                <td className="py-3 px-3 font-medium text-foreground">
                  {expense.title}
                  {expense.notes && <p className="text-[11px] text-muted-foreground font-normal">{expense.notes}</p>}
                </td>
                <td className="py-3 px-3 text-muted-foreground">{EXPENSE_CATEGORY_LABELS[expense.category]}</td>
                <td className="py-3 px-3 text-muted-foreground">{expense.vendor || '—'}</td>
                <td className="py-3 px-3 text-muted-foreground whitespace-nowrap">{PAYMENT_METHOD_LABELS[expense.paymentMethod]}</td>
                <td className="py-3 px-3 font-mono font-bold whitespace-nowrap">{formatCurrency(expense.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="md:hidden space-y-2.5">
        {expenses.map((expense) => (
          <li key={expense.id} className="p-3 bg-card rounded-lg border border-border shadow-xs text-xs space-y-1">
            <div className="flex items-start justify-between gap-2">
              <p className="font-medium text-sm text-foreground">{expense.title}</p>
              <p className="font-mono font-bold text-sm text-foreground">{formatCurrency(expense.amount)}</p>
            </div>
            <p className="text-muted-foreground">
              {[formatDate(expense.expenseDate), EXPENSE_CATEGORY_LABELS[expense.category], expense.vendor].filter(Boolean).join(' · ')}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
