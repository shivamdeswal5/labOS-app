import { api } from '@/config/api-client';
import type { DashboardStats } from './get-dashboard-stats.interface';

export const getDashboardStats = (): Promise<DashboardStats> => api.get<DashboardStats>('/reports/dashboard-stats');
