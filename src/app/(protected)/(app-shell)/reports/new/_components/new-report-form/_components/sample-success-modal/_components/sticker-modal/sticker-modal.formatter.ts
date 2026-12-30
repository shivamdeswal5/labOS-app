import { formatDateTime } from '@/lib/formatters';
import { formatPatientAge } from '@/lib/patient-age';
import type { RegisteredSample } from '../../sample-success-modal.interface';

export interface Sticker {
  specimen: string;
  tests: string;
  patientName: string;
  ageAndSex: string;
  reportNumber: string;
  registeredAt: string;
}

/**
 * One sticker per tube, in the words the lab set on its tests: a guessed tube can spoil a sample. Tests that name the
 * same tube share its sticker; a fasting and an after-meal sample get one each.
 */
export function toStickers({ panels, patient, reportNumber, registeredAt }: RegisteredSample): Sticker[] {
  const testsBySpecimen = new Map<string, string[]>();
  for (const { name, specimens } of panels) {
    for (const specimen of specimens.length > 0 ? specimens : ['Sample not set']) {
      testsBySpecimen.set(specimen, [...(testsBySpecimen.get(specimen) ?? []), name]);
    }
  }
  const ageAndSex = [formatPatientAge(patient.age), patient.sex?.[0]].filter(Boolean).join(' ');

  return [...testsBySpecimen].map(([specimen, tests]) => ({
    specimen,
    tests: tests.join(', '),
    patientName: patient.name.toUpperCase(),
    ageAndSex,
    reportNumber,
    registeredAt: formatDateTime(registeredAt),
  }));
}
