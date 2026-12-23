import { api } from '@/config/api-client';
import type { OutsourcedTest } from '../referrals.interface';
import type { CreateOutsourcedTestRequest } from './create-outsourced-test.interface';

export const createOutsourcedTest = (request: CreateOutsourcedTestRequest): Promise<OutsourcedTest> =>
  api.post<OutsourcedTest>('/referrals/outsourced', request);
