import { describe, expect, it } from 'vitest';
import { describeEvent } from './realtime.formatter';
import { RealtimeChannelEnum } from './realtime.interface';

const envelope = { channels: [], timestamp: '2026-12-23T10:00:00Z', traceId: 't' };

describe('describeEvent', () => {
  it('names the test, result and patient of a critical result', () => {
    const payload = { reportId: 'r1', labId: 'l1', patientName: 'Asha', parameterName: 'Potassium', value: '7.1' };
    expect(describeEvent({ ...envelope, event: RealtimeChannelEnum.ALERT_CRITICAL_VALUE, payload })).toEqual({
      tone: 'critical',
      title: 'Critical result',
      detail: 'Potassium: 7.1 (Asha)',
      href: '/reports/r1/entry',
    });
  });

  it('says that a plan has ended', () => {
    expect(describeEvent({ ...envelope, event: RealtimeChannelEnum.SUBSCRIPTION_LOCKED, payload: {} })).toMatchObject({
      tone: 'critical',
      title: 'Your plan has ended',
    });
  });
});
