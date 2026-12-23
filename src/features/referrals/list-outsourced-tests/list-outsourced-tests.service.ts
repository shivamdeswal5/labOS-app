import { api } from '@/config/api-client';
import { toOutsourcedTest, type OutsourcedTestResponse } from '../referrals.formatter';
import type { OutsourcedTest, OutsourcedTestStatus } from '../referrals.interface';

export async function listOutsourcedTests(status?: OutsourcedTestStatus, reportId?: string): Promise<OutsourcedTest[]> {
  const tests = await api.get<OutsourcedTestResponse[]>('/referrals/outsourced', { params: { status, reportId } });
  return tests.map(toOutsourcedTest);
}
