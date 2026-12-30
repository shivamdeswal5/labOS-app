import type { Page } from '@/lib/page';
import type { OutsourcedTest, OutsourcedTestStatus } from '../referrals.interface';

export interface OutsourcedTestFilter {
  /** Matches the patient, report number, test, lab or tracking number. */
  search?: string;
  status?: OutsourcedTestStatus;
}

export interface OutsourcedTestPage extends Page<OutsourcedTest> {
  /** The whole lab, whatever is searched for. */
  countByStatus: Record<OutsourcedTestStatus, number>;
  /** Without cancelled tests. */
  totalCost: number;
}
