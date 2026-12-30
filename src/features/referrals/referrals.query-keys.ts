import type { PageRequest } from '@/lib/page';
import type { OutsourcedTestFilter } from './list-outsourced-tests/list-outsourced-tests.interface';

/** Every query key of the referrals area. Invalidate through these, never with hand-typed arrays. */
export const referralsQueryKeys = {
  all: ['referrals'] as const,
  doctors: () => [...referralsQueryKeys.all, 'doctors'] as const,
  /** Prefix: every list of tests sent to another lab. */
  outsourcedTests: () => [...referralsQueryKeys.all, 'outsourced'] as const,
  outsourcedTestList: (filter: OutsourcedTestFilter, page: PageRequest) =>
    [...referralsQueryKeys.outsourcedTests(), filter, page] as const,
};
