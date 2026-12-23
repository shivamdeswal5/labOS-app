import type { OutsourcedTest } from './referrals.interface';

/** Postgres decimals arrive as text. */
export type OutsourcedTestResponse = Omit<OutsourcedTest, 'cost'> & { cost: number | string | null };

export const toOutsourcedTest = (test: OutsourcedTestResponse): OutsourcedTest => ({
  ...test,
  cost: test.cost === null ? null : Number(test.cost),
});
