import { CheckCircle2, Clock, TrendingUp, Users } from 'lucide-react';
import { StatCard } from '@/components/shared/stat-card';
import type { DashboardStats } from '@/features/reports/get-dashboard-stats/get-dashboard-stats.interface';
import { useRBAC } from '@/hooks/use-rbac';
import { formatCurrency } from '@/lib/formatters';

interface TodayFiguresProps {
  /** Undefined while loading. */
  stats?: DashboardStats;
}

const LOADING_VALUE = <span aria-label="Loading" className="block h-7 w-20 rounded bg-muted animate-pulse" />;

export function TodayFigures({ stats }: TodayFiguresProps) {
  const { canAccessRoute } = useRBAC();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {canAccessRoute('/billing') && (
        <StatCard
          label="Collected today"
          value={stats ? formatCurrency(stats.todayRevenue) : LOADING_VALUE}
          detail="payments received"
          icon={TrendingUp}
          href="/billing"
        />
      )}
      <StatCard
        label="Patients today"
        value={stats ? stats.todayPatientsCount : LOADING_VALUE}
        detail={stats && `${stats.todayReportsCount} ${stats.todayReportsCount === 1 ? 'sample' : 'samples'}`}
        icon={Users}
        href="/patients"
      />
      <StatCard
        label="Ready to sign"
        value={stats ? stats.readyForReviewCount : LOADING_VALUE}
        detail="results entered"
        icon={Clock}
        href="/accessions?status=DRAFT"
      />
      <StatCard
        label="Signed today"
        value={stats ? stats.finalizedTodayCount : LOADING_VALUE}
        detail="reports"
        icon={CheckCircle2}
        href="/accessions?status=FINALIZED"
      />
    </div>
  );
}
