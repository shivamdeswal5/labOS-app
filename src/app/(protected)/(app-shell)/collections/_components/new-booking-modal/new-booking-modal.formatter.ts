import type { CreateCollectionRequest } from '@/features/collections/create-collection/create-collection.interface';
import type { StaffMember } from '@/features/labs/labs.interface';
import { todayInIndia } from '@/lib/formatters';
import { toIndianMobile } from '@/lib/phone';
import type { NewBookingValues } from './new-booking-modal.schema';
import { TIME_SLOTS } from './new-booking-modal.constants';

export const emptyBooking = (): NewBookingValues => ({
  patientName: '',
  patientPhone: '',
  age: '',
  ageUnit: 'YRS',
  sex: '',
  address: '',
  preferredDate: todayInIndia(),
  timeSlot: TIME_SLOTS[0].value,
  isFastingRequired: false,
  testNames: [],
  collectorId: '',
  specialInstructions: '',
});

export const toCreateCollectionRequest = (values: NewBookingValues, collector?: StaffMember): CreateCollectionRequest => ({
  patientName: values.patientName,
  patientPhone: toIndianMobile(values.patientPhone) ?? values.patientPhone,
  patientAge: values.age ? `${values.age} ${values.ageUnit}` : undefined,
  patientSex: values.sex || undefined,
  address: values.address,
  preferredDate: values.preferredDate,
  timeSlot: values.timeSlot,
  isFastingRequired: values.isFastingRequired,
  testNames: values.testNames,
  specialInstructions: values.specialInstructions || undefined,
  assignedPhlebotomistId: collector?.id,
  assignedPhlebotomistName: collector?.fullName,
});
