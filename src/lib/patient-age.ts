const AGE = /^(\d+)\s*([a-z]*)\.?$/i;

/**
 * The patient's age with its unit. Ages are stored as typed at registration ("38 YRS", "5 MOS", "12 DAYS"; older
 * records may hold only "38", meaning years). Dropping the unit would print a 5-month-old baby as 5 years old.
 */
export function formatPatientAge(age: string | null | undefined): string {
  const text = (age ?? '').trim();
  const [, count, unit = ''] = AGE.exec(text) ?? [];
  if (!count) return text;
  if (/^(y|yrs?|years?)?$/i.test(unit)) return `${count} yrs`;
  if (/^(mos?|mths?|months?)$/i.test(unit)) return `${count} months`;
  if (/^(d|days?)$/i.test(unit)) return `${count} days`;
  return text;
}

/** "38 yrs / FEMALE", leaving out what is not recorded. */
export const describeAgeAndSex = (patient: { age?: string | null; sex?: string } | null | undefined): string =>
  [formatPatientAge(patient?.age), patient?.sex].filter(Boolean).join(' / ') || 'Age and sex not recorded';

/** "5 MOS" as the number and unit of the registration form. Null when the text has another shape. */
export function splitPatientAge(age: string | null | undefined): { age: string; ageUnit: 'YRS' | 'MOS' | 'DAYS' } | null {
  const [, count, unit = ''] = AGE.exec((age ?? '').trim()) ?? [];
  if (!count) return null;
  return { age: count, ageUnit: /^m/i.test(unit) ? 'MOS' : /^d/i.test(unit) ? 'DAYS' : 'YRS' };
}
