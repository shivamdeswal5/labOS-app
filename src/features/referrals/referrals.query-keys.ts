import type { OutsourcedTestStatus } from './referrals.interface';

/** Every query key of the referrals area. Invalidate through these, never with hand-typed arrays. */
export const referralsQueryKeys = {
  all: ['referrals'] as const,
  doctors: () => [...referralsQueryKeys.all, 'doctors'] as const,
  commissionSummary: () => [...referralsQueryKeys.all, 'commission', 'summary'] as const,
  doctorLedger: (doctorId: string | undefined) => [...referralsQueryKeys.all, 'commission', 'ledger', doctorId] as const,
  /** Prefix: every list of tests sent to another lab. */
  outsourcedTests: () => [...referralsQueryKeys.all, 'outsourced'] as const,
  outsourcedTestList: (status?: OutsourcedTestStatus, reportId?: string) =>
    [...referralsQueryKeys.outsourcedTests(), { status, reportId }] as const,
};
