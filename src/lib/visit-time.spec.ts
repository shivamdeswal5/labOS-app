import { describe, expect, it } from 'vitest';
import { formatVisitStart, formatVisitTime, splitVisitTime } from './visit-time';

describe('The time of a home visit', () => {
  it('says am and pm once, and names noon', () => {
    expect(splitVisitTime('07:30-08:30')).toEqual({ from: '7:30', until: 'to 8:30 am' });
    expect(splitVisitTime('11:00-12:00')).toEqual({ from: '11:00', until: 'am to 12 noon' });
    expect(formatVisitTime('11:00-13:00')).toBe('11 am to 1 pm');
    expect(formatVisitTime('16:00-17:00')).toBe('4 to 5 pm');
    expect([formatVisitStart('09:00-10:00'), formatVisitStart('12:00-13:00')]).toEqual(['9 am', '12 pm']);
  });
});
