import { api } from '@/config/api-client';
import type { SharedReport } from '../reports.interface';

/** Public: what a patient sees at /v/<shareToken>. */
export const getSharedReport = (shareToken: string): Promise<SharedReport> =>
  api.get<SharedReport>(`/reports/share/${shareToken}`);
