import type { VisitDay } from '@/features/collections/collections.interface';
import type { CreateCollectionRequest } from '@/features/collections/create-collection/create-collection.interface';
import type { StaffMember } from '@/features/labs/labs.interface';
import type { Patient } from '@/features/patients/patients.interface';
import { dayInIndia, todayInIndia } from '@/lib/formatters';
import { ageForForm } from '@/lib/patient-age';
import { toIndianMobile } from '@/lib/phone';
import { TIME_SLOTS } from './book-visit-drawer.constants';
import type { BookVisitValues } from './book-visit-drawer.schema';

const DAY_MS = 86_400_000;

export const emptyBooking = (): BookVisitValues => ({
  patientId: '',
  phone: '',
  name: '',
  age: '',
  ageUnit: 'YRS',
  sex: '',
  address: '',
  day: 'TOMORROW',
  date: '',
  timeSlot: '',
  testNames: [],
  isFastingRequired: false,
  collectorId: '',
  note: '',
});

export const dateOf = ({ day, date }: Pick<BookVisitValues, 'day' | 'date'>): string =>
  day === 'OTHER' ? date : dayInIndia(Date.now() + (day === 'TOMORROW' ? DAY_MS : 0));

/** The tab of the list where a visit on this date stands. */
export function tabFor(date: string): VisitDay {
  if (date <= todayInIndia()) return 'TODAY';
  return date === dayInIndia(Date.now() + DAY_MS) ? 'TOMORROW' : 'LATER';
}

/** Times that are over are not offered for today. */
export function slotsFor(date: string, now = new Date()) {
  if (date !== todayInIndia()) return TIME_SLOTS;
  const clock = now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
  return TIME_SLOTS.filter(({ value }) => value.split('-')[1] > clock);
}

/** The patient's saved details, ready to correct. A child's age keeps its unit. */
export function fromPatient({ id, name, age, sex, address }: Patient): Partial<BookVisitValues> {
  return { patientId: id, name, ...ageForForm(age), sex: sex ?? '', ...(address && { address }) };
}

export const toCreateCollectionRequest = (values: BookVisitValues, collector?: StaffMember): CreateCollectionRequest => ({
  patientId: values.patientId || undefined,
  patientName: values.name,
  patientPhone: toIndianMobile(values.phone) ?? values.phone,
  patientAge: `${values.age} ${values.ageUnit}`,
  patientSex: values.sex || undefined,
  address: values.address,
  preferredDate: dateOf(values),
  timeSlot: values.timeSlot,
  isFastingRequired: values.isFastingRequired,
  testNames: values.testNames,
  specialInstructions: values.note || undefined,
  assignedPhlebotomistId: collector?.id,
  assignedPhlebotomistName: collector?.fullName,
});
