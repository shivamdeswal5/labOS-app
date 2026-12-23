import { api } from '@/config/api-client';
import type { DetailedReport } from '../reports.interface';

export const finalizeReport = (reportId: string): Promise<DetailedReport> =>
  api.post<DetailedReport>(`/reports/${reportId}/finalize`, {});
