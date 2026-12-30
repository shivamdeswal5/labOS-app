'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { PageRequest } from '@/lib/page';
import { referralsQueryKeys } from '../referrals.query-keys';
import type { OutsourcedTestFilter } from './list-outsourced-tests.interface';
import { listOutsourcedTests } from './list-outsourced-tests.service';

export const useListOutsourcedTests = (filter: OutsourcedTestFilter, page: PageRequest) =>
  useQuery({
    queryKey: referralsQueryKeys.outsourcedTestList(filter, page),
    queryFn: () => listOutsourcedTests(filter, page),
    placeholderData: keepPreviousData,
  });
