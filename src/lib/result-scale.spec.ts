import { describe, expect, it } from 'vitest';
import { placeOnScale } from './result-scale';

const haemoglobin = { type: 'numeric' as const, min: 12, max: 15.5 };

describe('placeOnScale', () => {
  it('puts the limits at the edges of the band', () => {
    expect(placeOnScale(haemoglobin, '12')).toEqual({ position: 36, bandStart: 36, bandEnd: 64, gap: null });
    expect(placeOnScale(haemoglobin, '15.5')?.position).toBe(64);
  });

  it('says how far a result is from normal, without rounding errors', () => {
    expect(placeOnScale(haemoglobin, '11.1')?.gap).toBe('0.9 below normal');
    expect(placeOnScale({ type: 'numeric', min: 4000, max: 11000 }, '12,500')?.gap).toBe('1,500 above normal');
  });

  it('never leaves the line', () => {
    expect(placeOnScale(haemoglobin, '1')?.position).toBe(3);
    expect(placeOnScale(haemoglobin, '900')?.position).toBe(97);
  });

  it('has a band that is open on one side when there is one limit', () => {
    expect(placeOnScale({ type: 'numeric', max: 150 }, '75')).toEqual({ position: 32, bandStart: 0, bandEnd: 64, gap: null });
    expect(placeOnScale({ type: 'numeric', min: 40 }, '30')).toMatchObject({ bandStart: 36, bandEnd: 100, gap: '10 below normal' });
    expect(placeOnScale({ type: 'numeric', min: 40 }, '30')!.position).toBeLessThan(36);
    expect(placeOnScale({ type: 'numeric', min: 40 }, '50')!.position).toBeGreaterThan(36);
  });

  it('draws nothing for words or without a range for this patient', () => {
    expect(placeOnScale(haemoglobin, 'haemolysed')).toBeNull();
    expect(placeOnScale({ type: 'gender_specific', male: { min: 13, max: 17 } }, '14', 'FEMALE')).toBeNull();
    expect(placeOnScale({ type: 'text', text: 'Nil' }, '1')).toBeNull();
  });
});
