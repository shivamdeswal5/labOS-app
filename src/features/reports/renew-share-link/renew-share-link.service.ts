import { api } from '@/config/api-client';
import type { RenewShareLinkResponse } from './renew-share-link.interface';

export const renewShareLink = (reportId: string): Promise<RenewShareLinkResponse> =>
  api.post<RenewShareLinkResponse>(`/reports/${reportId}/renew-share-link`, {});
