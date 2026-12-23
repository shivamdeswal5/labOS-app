import { describe, expect, it } from 'vitest';
import { describeAgeAndSex, formatPatientAge } from './patient-age';

describe('formatPatientAge', () => {
  it('keeps the unit, so a baby is never shown in years', () => {
    expect(formatPatientAge('5 MOS')).toBe('5 months');
    expect(formatPatientAge('12 DAYS')).toBe('12 days');
    expect(formatPatientAge('38 YRS')).toBe('38 yrs');
  });

  it('shows the age worked out by the backend', () => {
    expect(formatPatientAge({ years: 0, months: 5, days: 153, label: '5 months' })).toBe('5 months');
  });

  it('reads a bare number as years and leaves unknown text as typed', () => {
    expect(formatPatientAge('38')).toBe('38 yrs');
    expect(formatPatientAge('2Y 3M')).toBe('2Y 3M');
    expect(formatPatientAge(null)).toBe('');
  });
});

describe('describeAgeAndSex', () => {
  it('leaves out what is not recorded', () => {
    expect(describeAgeAndSex({ age: '5 MOS', sex: 'MALE' })).toBe('5 months / MALE');
    expect(describeAgeAndSex({ sex: 'FEMALE' })).toBe('FEMALE');
    expect(describeAgeAndSex(undefined)).toBe('Age and sex not recorded');
  });
});
