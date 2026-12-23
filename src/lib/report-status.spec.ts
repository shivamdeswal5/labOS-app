import { describe, expect, it } from 'vitest';
import { canSendToPatient, rulesFor } from './report-status';

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

describe('report status rules', () => {
  it('lets results be edited only before signing', () => {
    expect(rulesFor({ status: 'DRAFT' }).canEditResults).toBe(true);
    expect(rulesFor({ status: 'FINALIZED' }).canEditResults).toBe(false);
  });

  it.each([
    ['DRAFT' as const, inDays(5), false],
    ['FINALIZED' as const, inDays(5), true],
    ['FINALIZED' as const, inDays(-1), false],
    ['FINALIZED' as const, null, true],
  ])('%s with a link until %s can be sent: %s', (status, shareExpiresAt, expected) => {
    expect(canSendToPatient({ status, shareExpiresAt })).toBe(expected);
  });
});
