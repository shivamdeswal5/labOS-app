'use client';

import { Activity, CheckCircle2, TrendingDown, Wallet } from 'lucide-react';
import { QueryErrorState } from '@/components/shared';
import { StatCard } from '@/components/shared/stat-card';
import { useGetFinancialSummary } from '@/features/billing/get-financial-summary/use-get-financial-summary';
import { formatCurrency } from '@/lib/formatters';

/** This month's figures. */
export function FinancialSummary() {
  const { data: summary, error, refetch, isFetching } = useGetFinancialSummary();

  if (!summary) {
    return error ? (
      <QueryErrorState title="This month’s figures could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />
    ) : (
      <div className="h-24 bg-muted/40 rounded-lg border border-border animate-pulse" />
    );
  }
  const paidShare =
    summary.totalRevenue > 0 ? `${Math.round((summary.totalPaid / summary.totalRevenue) * 100)}% paid` : 'No bills yet';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <StatCard label="Billed this month" value={formatCurrency(summary.totalRevenue)} detail={`${summary.invoicesCount} bills`} icon={Wallet} />
      <StatCard label="Collected on these bills" value={formatCurrency(summary.totalPaid)} detail={paidShare} icon={CheckCircle2} />
      <StatCard label="Expenses this month" value={formatCurrency(summary.totalExpenses)} detail={`${summary.expensesCount} recorded`} icon={TrendingDown} />
      <StatCard label="Collected minus expenses" value={formatCurrency(summary.netCashFlow)} icon={Activity} />
    </div>
  );
}
