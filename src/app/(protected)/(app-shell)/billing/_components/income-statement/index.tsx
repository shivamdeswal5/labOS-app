'use client';

import { ArrowDownToLine, Printer } from 'lucide-react';
import { QueryErrorState, TableSkeleton } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { useGetFinancialSummary } from '@/features/billing/get-financial-summary/use-get-financial-summary';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { exportToCsv } from '@/lib/csv-exporter';
import { formatCurrency, todayInIndia } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { toIncomeStatementRows } from './income-statement.formatter';

/** Money collected and spent this month, from the bills and expenses recorded in LabOS. */
export function IncomeStatement() {
  const { data: lab } = useGetLab();
  const { data: summary, error, refetch, isFetching } = useGetFinancialSummary();
  const month = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });

  if (!summary) {
    return error ? (
      <QueryErrorState title="The statement could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />
    ) : (
      <TableSkeleton columns={2} />
    );
  }
  const rows = toIncomeStatementRows(summary);

  return (
    <div className="space-y-3">
      <div className="flex justify-end gap-2 print:hidden">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="gap-1.5"
          onClick={() =>
            exportToCsv({
              filename: `income-and-expenses-${todayInIndia()}`,
              headers: ['Line', 'Amount (INR)'],
              rows: rows.map((row) => [row.label, row.amount]),
            })
          }
        >
          <ArrowDownToLine className="w-3.5 h-3.5" />
          Export CSV
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => window.print()} className="gap-1.5">
          <Printer className="w-3.5 h-3.5" />
          Print statement
        </Button>
      </div>

      <div data-printable-area="true" className="bg-card border border-border rounded-xl p-5 sm:p-8 space-y-5 text-sm">
        <div className="border-b border-border pb-4">
          <h2 className="text-base font-bold text-foreground">{lab?.name}</h2>
          <p className="text-xs text-muted-foreground">Income and expenses, {month} so far</p>
        </div>

        <dl className="divide-y divide-border border border-border rounded-lg">
          {rows.map((row) => (
            <div key={row.label} className={cn('flex justify-between p-3', row.isTotal && 'bg-muted/40 font-semibold')}>
              <dt className="text-foreground">{row.label}</dt>
              <dd className="font-mono text-foreground">{formatCurrency(row.amount)}</dd>
            </div>
          ))}
        </dl>

        <p className="text-xs text-muted-foreground">
          Based only on bills and expenses recorded in LabOS this month. Fees paid to referral laboratories and
          commissions paid to doctors are included only if you also record them as expenses.
        </p>
      </div>
    </div>
  );
}
