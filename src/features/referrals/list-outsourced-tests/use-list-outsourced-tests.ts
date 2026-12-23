'use client';

import { useQuery } from '@tanstack/react-query';
import { referralsQueryKeys } from '../referrals.query-keys';
import type { OutsourcedTestStatus } from '../referrals.interface';
import { listOutsourcedTests } from './list-outsourced-tests.service';

export const useListOutsourcedTests = (status?: OutsourcedTestStatus, reportId?: string) =>
  useQuery({
    queryKey: referralsQueryKeys.outsourcedTestList(status, reportId),
    queryFn: () => listOutsourcedTests(status, reportId),
    staleTime: 10 * 1000,
  });
