import { api } from '@/config/api-client';
import type { OutsourcedTest } from '../referrals.interface';
import type { UpdateOutsourcedStatusRequest } from './update-outsourced-status.interface';

export const updateOutsourcedStatus = ({ id, dto }: { id: string; dto: UpdateOutsourcedStatusRequest }): Promise<OutsourcedTest> =>
  api.patch<OutsourcedTest>(`/referrals/outsourced/${id}/status`, dto);
