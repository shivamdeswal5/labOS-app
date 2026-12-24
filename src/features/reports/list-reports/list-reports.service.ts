import { api } from '@/config/api-client';
import type { ListedReport, ReportStatus } from '../reports.interface';

export const listReports = (status?: ReportStatus, patientId?: string): Promise<ListedReport[]> =>
  api.get<ListedReport[]>('/reports', { params: { status, patientId } });
