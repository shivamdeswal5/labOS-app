'use client';

import { Suspense } from 'react';
import { Receipt, TrendingDown, TrendingUp } from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/shared';
import { RoleGate } from '@/components/shared/role-gate';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { useRBAC } from '@/hooks/use-rbac';
import { useURLState } from '@/hooks/use-url-state';
import { ROUTE_PERMISSIONS } from '@/lib/access-control';
import { ExpensesTab } from './_components/expenses-tab';
import { FinancialSummary } from './_components/financial-summary';
import { IncomeStatement } from './_components/income-statement';
import { InvoicesTab } from './_components/invoices-tab';

const INVOICES_TAB = { value: 'invoices', label: 'Patient bills', icon: Receipt } as const;
const EXPENSES_TAB = { value: 'expenses', label: 'Expenses', icon: TrendingDown } as const;
const STATEMENT_TAB = { value: 'statement', label: 'Income and expenses', icon: TrendingUp } as const;

function Billing() {
  const { can } = useRBAC();
  const { getParam, setParams } = useURLState();
  const canViewSummary = can('BILLING:PNL_VIEW');

  const tabs = [
    INVOICES_TAB,
    ...(can('BILLING:EXPENSES_VIEW') ? [EXPENSES_TAB] : []),
    ...(canViewSummary ? [STATEMENT_TAB] : []),
  ];
  const activeTab = tabs.find((tab) => tab.value === getParam('tab'))?.value ?? 'invoices';

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Billing & Expenses"
        subtitle="Patient bills, payments and what the lab spends"
        icon={<Receipt className="w-4 h-4" />}
        breadcrumbs={[{ label: 'Billing & Expenses' }]}
      />
      {canViewSummary && activeTab !== 'statement' && <FinancialSummary />}
      {tabs.length > 1 && (
        <SegmentedTabs
          label="Billing sections"
          tabs={tabs}
          value={activeTab}
          // Each tab has its own search and filters.
          onChange={(tab) =>
            setParams({ tab: tab === 'invoices' ? null : tab, search: null, status: null, method: null, category: null, page: null })
          }
        />
      )}
      {activeTab === 'invoices' && <InvoicesTab />}
      {activeTab === 'expenses' && <ExpensesTab />}
      {activeTab === 'statement' && <IncomeStatement />}
    </div>
  );
}

export default function BillingPage() {
  return (
    <PageContainer variant="full-bleed">
      <RoleGate allowedRoles={ROUTE_PERMISSIONS['/billing']} showDeniedView>
        <Suspense>
          <Billing />
        </Suspense>
      </RoleGate>
    </PageContainer>
  );
}
