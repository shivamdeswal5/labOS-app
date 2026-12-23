import { api } from '@/config/api-client';
import type { DetailedReport } from '../reports.interface';
import type { EnterResultsRequest } from './enter-results.interface';

export const enterResults = (reportId: string, results: EnterResultsRequest): Promise<DetailedReport> =>
  api.put<DetailedReport>(`/reports/${reportId}/results`, results);
