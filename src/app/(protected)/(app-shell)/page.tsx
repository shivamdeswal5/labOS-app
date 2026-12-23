'use client';

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ClipboardList, FilePlus2, LayoutDashboard, RefreshCw } from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { PageHeader, QueryErrorState } from '@/components/shared';
import { RoleGate } from '@/components/shared/role-gate';
import { Button } from '@/components/ui/button';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { useGetDashboardStats } from '@/features/reports/get-dashboard-stats/use-get-dashboard-stats';
import { useRBAC } from '@/hooks/use-rbac';
import { homeRouteFor, ROUTE_PERMISSIONS } from '@/lib/access-control';
import { cn } from '@/lib/utils';
import { ActionQueue } from './_components/action-queue';
import { GettingStartedGuide } from './_components/getting-started-guide';
import { ShortcutTiles } from './_components/shortcut-tiles';
import { TodayFigures } from './_components/today-figures';

function Dashboard() {
  const { data: stats, isLoading, error, refetch, isFetching } = useGetDashboardStats();
  const { data: lab } = useGetLab();
  const { can, currentRole } = useRBAC();

  return (
    <div className="space-y-6">
      <PageHeader
        title={lab?.name ?? 'Dashboard'}
        subtitle="Today at a glance"
        icon={<LayoutDashboard className="w-4 h-4" />}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching} className="h-8 text-xs gap-1.5">
              <RefreshCw className={cn('w-3.5 h-3.5', isFetching && 'animate-spin')} />
              Refresh
            </Button>
            <Button asChild size="sm" variant="outline" className="h-8 text-xs gap-1.5">
              <Link href="/accessions">
                <ClipboardList className="w-3.5 h-3.5" />
                Worklist
              </Link>
            </Button>
            {can('REPORTS:CREATE') && (
              <Button asChild size="sm" className="h-8 text-xs gap-1.5 font-semibold">
                <Link href="/reports/new">
                  <FilePlus2 className="w-3.5 h-3.5" />
                  New sample
                </Link>
              </Button>
            )}
          </>
        }
      />

      {currentRole === 'OWNER' && <GettingStartedGuide />}

      {error && (
        <QueryErrorState
          title={stats ? "Today's numbers could not be refreshed. These are the last ones that loaded." : "Today's numbers could not be loaded"}
          error={error}
          onRetry={refetch}
          isRetrying={isFetching}
        />
      )}

      {/* Without numbers, show only the error above: zeros or "nothing waiting" would be read as real. */}
      {(isLoading || stats) && (
        <>
          <ActionQueue stats={stats} />
          <TodayFigures stats={stats} />
        </>
      )}

      <ShortcutTiles />
    </div>
  );
}

export default function DashboardPage() {
  const { currentRole } = useRBAC();
  // Everyone lands here after signing in; roles without a dashboard go to their own first page.
  if (currentRole && homeRouteFor(currentRole) !== '/') redirect(homeRouteFor(currentRole));

  return (
    <PageContainer>
      <RoleGate allowedRoles={ROUTE_PERMISSIONS['/']} showDeniedView>
        <Dashboard />
      </RoleGate>
    </PageContainer>
  );
}
