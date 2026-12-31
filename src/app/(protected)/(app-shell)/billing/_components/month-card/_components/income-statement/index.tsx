import { ArrowDownToLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SumList } from '@/components/ui/sum-list';
import type { FinancialSummary } from '@/features/billing/get-financial-summary/get-financial-summary.interface';
import { exportToCsv } from '@/lib/csv-exporter';
import { todayInIndia } from '@/lib/formatters';
import { toIncomeStatementRows } from './income-statement.formatter';

/** Money received and spent this month, kind by kind. */
export function IncomeStatement({ summary }: { summary: FinancialSummary }) {
  const lines = toIncomeStatementRows(summary);
  return (
    <div className="space-y-6">
      <SumList lines={lines} />
      <p className="text-sm text-muted-foreground">
        Only bills and spending recorded in Pathiq this month. What another lab charges you counts only if you also add it as spending.
      </p>
      <Button
        type="button"
        variant="outline"
        onClick={() =>
          exportToCsv({
            filename: `income-and-spending-${todayInIndia()}`,
            headers: ['Line', 'Amount (INR)'],
            rows: lines.map(({ label, amount }) => [label, amount]),
          })
        }
      >
        <ArrowDownToLine className="size-4.5" />
        Download for Excel
      </Button>
    </div>
  );
}
