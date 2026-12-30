import type { ReferringDoctor } from '@/features/referrals/referrals.interface';
import { dayInIndia, formatDate, formatDayMonth, todayInIndia } from '@/lib/formatters';
import { toIndianMobile } from '@/lib/phone';

export interface DoctorGroup {
  title: string;
  isUrgent: boolean;
  doctors: ReferringDoctor[];
}

const isToPhone = ({ patientToPhoneAbout }: ReferringDoctor) => patientToPhoneAbout !== null;
const isWaiting = ({ waitingReportCount }: ReferringDoctor) => waitingReportCount > 0;
const hasStopped = ({ patientsThisMonth, lastPatientAt }: ReferringDoctor) => patientsThisMonth === 0 && lastPatientAt !== null;

/** Every doctor stands in the first group that fits. */
const GROUPS: { title: string; belongs: (doctor: ReferringDoctor) => boolean }[] = [
  { title: 'Phone now', belongs: isToPhone },
  { title: 'Waiting for reports', belongs: isWaiting },
  { title: 'No patient this month', belongs: hasStopped },
  { title: 'Nothing waiting', belongs: () => true },
];
const SHOWN_ORDER = ['Phone now', 'Waiting for reports', 'Nothing waiting', 'No patient this month'];

export function groupDoctors(doctors: ReferringDoctor[]): DoctorGroup[] {
  const titleOf = (doctor: ReferringDoctor) => GROUPS.find(({ belongs }) => belongs(doctor))?.title;
  return SHOWN_ORDER.map((title) => ({ title, isUrgent: title === 'Phone now', doctors: doctors.filter((doctor) => titleOf(doctor) === title) })).filter(
    (group) => group.doctors.length > 0,
  );
}

const squeeze = (text: string) => text.toLowerCase().replace(/[\s.]/g, '');

/** Name, clinic or phone. Spaces, dots and capitals do not matter. */
export const searchDoctors = (doctors: ReferringDoctor[], search: string): ReferringDoctor[] =>
  doctors.filter(({ name, clinic, phone }) => squeeze([name, clinic, phone].join(' ')).includes(squeeze(search)));

const formatDay = (date: string) => (dayInIndia(date).slice(0, 4) === todayInIndia().slice(0, 4) ? formatDayMonth(date) : formatDate(date));

export function describeDoctor(doctor: ReferringDoctor): string {
  if (doctor.patientToPhoneAbout) return `About ${doctor.patientToPhoneAbout}`;
  if (isWaiting(doctor)) return `${doctor.waitingReportCount} ${doctor.waitingReportCount === 1 ? 'report' : 'reports'} to come`;
  return hasStopped(doctor) && doctor.lastPatientAt ? `Last patient ${formatDay(doctor.lastPatientAt)}` : '';
}

const bareName = (name: string) => squeeze(name.split(',')[0]).replace(/^dr/, '');

/** Somebody already in the list with this name or phone number. Two doctors of one clinic may share a number, so it only warns. */
export function findTwin(doctors: ReferringDoctor[], { name, phone }: { name: string; phone: string }, ownId?: string): ReferringDoctor | undefined {
  const mobile = toIndianMobile(phone);
  return doctors.find(
    (doctor) =>
      doctor.id !== ownId && ((bareName(name) !== '' && bareName(doctor.name) === bareName(name)) || (mobile !== null && toIndianMobile(doctor.phone) === mobile)),
  );
}
