import type { DashboardStats } from '@/features/reports/get-dashboard-stats/get-dashboard-stats.interface';

export interface ActionItem {
  id: string;
  title: string;
  detail: string;
  action: string;
  href: string;
  isUrgent?: boolean;
}

const countOf = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** Everything that waits for someone, most urgent first. */
export function toActionItems(stats: DashboardStats): ActionItem[] {
  const { overdueCount, readyForReviewCount, pendingCollectionsCount, pendingResultsCount } = stats;

  return [
    overdueCount > 0 && {
      id: 'overdue',
      title: countOf(overdueCount, 'report is late', 'reports are late'),
      detail: 'Registered more than 24 hours ago and still not signed.',
      action: 'Open unsigned reports',
      href: '/accessions?status=DRAFT',
      isUrgent: true,
    },
    readyForReviewCount > 0 && {
      id: 'ready-to-sign',
      title: countOf(readyForReviewCount, 'report is ready to sign', 'reports are ready to sign'),
      detail: 'Results are entered. A pathologist needs to check and sign.',
      action: 'Check and sign',
      href: '/accessions?status=DRAFT',
    },
    pendingResultsCount > 0 && {
      id: 'results',
      title: countOf(pendingResultsCount, 'sample needs results', 'samples need results'),
      detail: 'Registered, but no results entered yet.',
      action: 'Enter results',
      href: '/accessions?status=DRAFT',
    },
    pendingCollectionsCount > 0 && {
      id: 'collections',
      title: countOf(pendingCollectionsCount, 'home collection is open', 'home collections are open'),
      detail: 'Booked for today or later, sample not collected yet.',
      action: 'Open collections',
      href: '/collections',
    },
  ].filter((item) => item !== false);
}
