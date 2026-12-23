import { api } from '@/config/api-client';
import type { DetailedReport, ReportStatus } from '../reports.interface';

export const listReports = (status?: ReportStatus, patientId?: string): Promise<DetailedReport[]> =>
  api.get<DetailedReport[]>('/reports', { params: { status, patientId } });
