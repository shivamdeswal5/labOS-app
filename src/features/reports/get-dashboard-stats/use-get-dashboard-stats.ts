'use client';

import { useQuery } from '@tanstack/react-query';
import { reportsQueryKeys } from '../reports.query-keys';
import { getDashboardStats } from './get-dashboard-stats.service';

export const useGetDashboardStats = () =>
  useQuery({
    queryKey: reportsQueryKeys.dashboardStats(),
    queryFn: getDashboardStats,
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
