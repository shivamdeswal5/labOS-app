import type { PatientAge } from '@/features/patients/patients.interface';

const AGE = /^(\d+)\s*([a-z]*)\.?$/i;

/**
 * An age with its unit. A home collection keeps the age as typed ("38 YRS", "5 MOS"); a patient has a worked-out one.
 * Dropping the unit would print a 5-month-old baby as 5 years old.
 */
export function formatPatientAge(age: PatientAge | string | null | undefined): string {
  if (typeof age === 'object') return age?.label ?? '';
  const text = (age ?? '').trim();
  const [, count, unit = ''] = AGE.exec(text) ?? [];
  if (!count) return text;
  if (/^(y|yrs?|years?)?$/i.test(unit)) return `${count} yrs`;
  if (/^(mos?|mths?|months?)$/i.test(unit)) return `${count} months`;
  if (/^(d|days?)$/i.test(unit)) return `${count} days`;
  return text;
}

/** "38 yrs, female", leaving out what is not recorded. */
export const describeAgeAndSex = (patient: { age?: PatientAge | string | null; sex?: string } | null | undefined): string =>
  [formatPatientAge(patient?.age), patient?.sex?.toLowerCase()].filter(Boolean).join(', ') || 'Age and sex not recorded';

/** "5 MOS" as the number and unit of the registration form. Null when the text has another shape. */
export function splitPatientAge(age: string | null | undefined): { age: string; ageUnit: 'YRS' | 'MOS' | 'DAYS' } | null {
  const [, count, unit = ''] = AGE.exec((age ?? '').trim()) ?? [];
  if (!count) return null;
  return { age: count, ageUnit: /^m/i.test(unit) ? 'MOS' : /^d/i.test(unit) ? 'DAYS' : 'YRS' };
}

/** A worked-out age as the number and unit a form asks for. A baby keeps months or days. */
export function ageForForm(age: PatientAge | null | undefined): { age: string; ageUnit: 'YRS' | 'MOS' | 'DAYS' } {
  if (!age) return { age: '', ageUnit: 'YRS' };
  if (age.years > 0) return { age: String(age.years), ageUnit: 'YRS' };
  return age.months > 0 ? { age: String(age.months), ageUnit: 'MOS' } : { age: String(age.days), ageUnit: 'DAYS' };
}
