import { api } from '@/config/api-client';
import type { PageRequest } from '@/lib/page';
import { toOutsourcedTest, type OutsourcedTestResponse } from '../referrals.formatter';
import type { OutsourcedTestFilter, OutsourcedTestPage } from './list-outsourced-tests.interface';

type OutsourcedTestPageResponse = Omit<OutsourcedTestPage, 'data'> & { data: OutsourcedTestResponse[] };

export async function listOutsourcedTests(filter: OutsourcedTestFilter, page: PageRequest): Promise<OutsourcedTestPage> {
  const response = await api.get<OutsourcedTestPageResponse>('/referrals/outsourced', { params: { ...filter, ...page } });
  return { ...response, data: response.data.map(toOutsourcedTest) };
}
