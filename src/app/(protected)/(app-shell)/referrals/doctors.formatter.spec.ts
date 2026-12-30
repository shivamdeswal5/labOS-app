import { describe, expect, it } from 'vitest';
import type { ReferringDoctor } from '@/features/referrals/referrals.interface';
import { describeDoctor, findTwin, groupDoctors, searchDoctors } from './doctors.formatter';

const doctor = (changes: Partial<ReferringDoctor>): ReferringDoctor => ({
  id: 'd-1',
  name: 'Dr. Anil Rao, MBBS, MD',
  clinic: 'Rao Clinic, Station Road',
  phone: '+919999900201',
  email: null,
  notes: null,
  patientsThisMonth: 2,
  patientsLastMonth: 1,
  lastPatientAt: '2026-12-20T06:00:00Z',
  waitingReportCount: 0,
  timedReportCount: 0,
  onTimeReportCount: 0,
  patientToPhoneAbout: null,
  ...changes,
});

describe('the list of doctors', () => {
  it('puts a doctor to phone first, also when reports are waiting', () => {
    const groups = groupDoctors([
      doctor({ id: 'stopped', patientsThisMonth: 0 }),
      doctor({ id: 'new', patientsThisMonth: 0, lastPatientAt: null }),
      doctor({ id: 'waiting', waitingReportCount: 3 }),
      doctor({ id: 'urgent', waitingReportCount: 1, patientToPhoneAbout: 'Kavita Sharma' }),
    ]);
    expect(groups.map(({ title, doctors }) => [title, doctors.map(({ id }) => id)])).toEqual([
      ['Phone now', ['urgent']],
      ['Waiting for reports', ['waiting']],
      ['Nothing waiting', ['new']],
      ['No patient this month', ['stopped']],
    ]);
  });

  it('says what a doctor waits for', () => {
    expect(describeDoctor(doctor({ patientToPhoneAbout: 'Kavita Sharma', waitingReportCount: 2 }))).toBe('About Kavita Sharma');
    expect(describeDoctor(doctor({ waitingReportCount: 1 }))).toBe('1 report to come');
    expect(describeDoctor(doctor({ patientsThisMonth: 0, lastPatientAt: null }))).toBe('');
  });

  it('finds by name, clinic or a phone number typed with spaces', () => {
    const doctors = [doctor({})];
    expect(['dr anil', 'station road', '99999 00201'].map((text) => searchDoctors(doctors, text).length)).toEqual([1, 1, 1]);
    expect(searchDoctors(doctors, 'mirza')).toEqual([]);
  });
});

describe('findTwin', () => {
  const doctors = [doctor({})];
  it.each([
    ['the same name without the title', { name: 'anil rao', phone: '' }, true],
    ['the same phone number', { name: 'Dr. Sana Mirza', phone: '99999 00201' }, true],
    ['another doctor', { name: 'Dr. Sana Mirza', phone: '99999 00202' }, false],
    ['nothing typed yet', { name: '', phone: '' }, false],
  ])('%s', (_, typed, isFound) => expect(Boolean(findTwin(doctors, typed))).toBe(isFound));

  it('does not warn about the doctor being edited', () => expect(findTwin(doctors, { name: 'Dr. Anil Rao', phone: '' }, 'd-1')).toBeUndefined());
});
