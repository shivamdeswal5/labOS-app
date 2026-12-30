import { describe, expect, it } from 'vitest';
import type { OutsourcedTest } from '@/features/referrals/referrals.interface';
import { headlineOf, historyOf } from './send-outs.formatter';

const NOW = Date.parse('2026-12-24T06:00:00Z');
const sentOut = (changes: Partial<OutsourcedTest>) =>
  ({ status: 'SENT', referenceLabName: 'City Lab', createdAt: '2026-12-20T06:00:00Z', sentAt: null, receivedAt: null, courierName: null, courierTrackingNumber: null, receivedByName: null, ...changes }) as OutsourcedTest;

describe('a test at another lab', () => {
  it.each([
    ['not sent', { status: 'PENDING' as const }, 'Send to City Lab'],
    ['sent today', { sentAt: '2026-12-24T03:00:00Z' }, 'Sent today to City Lab'],
    // 11:30 pm and 6 am in India: one night apart, although less than 24 hours.
    ['sent last night', { sentAt: '2026-12-23T18:00:00Z' }, '1 day at City Lab'],
    ['no date was saved', {}, 'Sent to City Lab'],
    ['answered', { status: 'RECEIVED' as const }, 'Here from City Lab'],
  ])('%s', (_, changes, words) => {
    const { star, text } = headlineOf(sentOut(changes), NOW);
    expect(`${star} ${text}`).toBe(words);
  });

  it('says who took it and who typed in the result', () => {
    const lines = historyOf(sentOut({ sentAt: '2026-12-21T06:00:00Z', courierName: 'Ramesh', courierTrackingNumber: 'CR-1', receivedAt: '2026-12-22T06:00:00Z', receivedByName: 'Asha' }));
    expect(lines.map(({ text }) => text)).toEqual(['Added to the list', 'Sent with Ramesh, number CR-1', 'Result typed in by Asha']);
  });
});
