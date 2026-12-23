import { api } from '@/config/api-client';
import type { DetailedReport } from '../reports.interface';

export const getReport = (reportId: string): Promise<DetailedReport> => api.get<DetailedReport>(`/reports/${reportId}`);
