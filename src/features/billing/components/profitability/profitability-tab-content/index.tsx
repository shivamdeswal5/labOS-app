'use client';

import { FlaskConical } from 'lucide-react';
import {
  useTestProfitability,
  useDiagnosticPnL,
  useProfitabilitySummary,
} from '@/features/billing/api/use-profitability';
import { ProfitabilityKpiRibbon } from '../profitability-kpi-ribbon';
import { BreakevenAdvisorCard } from '../breakeven-advisor-card';
import { UnitMarginsTable } from '../unit-margins-table';
import { PnLStatementSheet } from '../pnl-statement-sheet';
import { TableSkeleton } from '@/components/shared/table-skeleton';

export function ProfitabilityTabContent() {
  const { data: metrics = [], isLoading: isMetricsLoading } = useTestProfitability();
  const { data: pnl, isLoading: isPnLLoading } = useDiagnosticPnL();
  const summary = useProfitabilitySummary();

  if (isMetricsLoading || isPnLLoading || !pnl) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-card rounded-xl border border-border/70 p-3.5 animate-pulse" />
          ))}
        </div>
        <div className="h-40 bg-card rounded-2xl border border-border/70 p-4 animate-pulse" />
        <TableSkeleton rows={8} columns={7} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ProfitabilityKpiRibbon summary={summary} />

      {metrics.length > 0 ? (
        <>
          <BreakevenAdvisorCard metrics={metrics} />
          <UnitMarginsTable metrics={metrics} />
        </>
      ) : (
        <div className="rounded-xl border border-border bg-card p-5 flex items-start gap-3 text-xs">
          <div className="p-2 rounded-lg bg-muted text-muted-foreground shrink-0">
            <FlaskConical className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <p className="font-semibold text-foreground">
              Per-test reagent costing &amp; breakeven analysis coming in Phase 2
            </p>
            <p className="text-muted-foreground leading-relaxed">
              The P&amp;L statement below calculates directly from your live billing invoices and
              recorded operational expenses without mock estimates.
            </p>
          </div>
        </div>
      )}

      <PnLStatementSheet pnl={pnl} />
    </div>
  );
}
