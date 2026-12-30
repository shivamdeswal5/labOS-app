import { describe, expect, it } from 'vitest';
import type { Patient } from '@/features/patients/patients.interface';
import { toFormValues, toUpdatePatientRequest } from './edit-patient-drawer.formatter';

const baby = {
  name: 'Baby', sex: 'MALE', age: { years: 0, months: 5, days: 3, label: '5 months' }, dateOfBirth: '2026-07-21', isBirthDateEstimated: true, phone: '+919812345678',
} as Patient;

describe('Correcting a patient', () => {
  it('keeps the unit of a baby’s age and does not move an unchanged birthday', () => {
    const before = toFormValues(baby);
    expect(before).toMatchObject({ age: '5', ageUnit: 'MOS', dateOfBirth: '' });
    expect(toUpdatePatientRequest({ ...before, name: 'Baby Rao' }, before)).toEqual({ name: 'Baby Rao', sex: 'MALE', phone: '+919812345678', address: null });
  });

  it('sends a new age, or the birthday when it is known', () => {
    const before = toFormValues(baby);
    expect(toUpdatePatientRequest({ ...before, age: '6' }, before)).toMatchObject({ age: '6 MOS' });
    expect(toUpdatePatientRequest({ ...before, dateOfBirth: '2026-07-01' }, before)).toMatchObject({ dateOfBirth: '2026-07-01' });
  });
});
