import type { CollectionRequest } from '@/features/collections/collections.interface';
import type { CreatePatientRequest } from '@/features/patients/create-patient/create-patient.interface';
import type { MasterPanel } from '@/features/panels/panels.interface';
import type { Patient } from '@/features/patients/patients.interface';
import type { CreateReportRequest } from '@/features/reports/create-report/create-report.interface';
import { splitPatientAge } from '@/lib/patient-age';
import { toIndianMobile } from '@/lib/phone';
import type { NewReportValues } from './new-report-form.schema';

/** The home visit an empty form is filled from, with the lab's tests to find the booked ones. */
export interface VisitedSample {
  visit: CollectionRequest;
  panels: MasterPanel[];
}

const COUNTER_METHODS = ['UPI', 'CASH', 'CARD'] as const;

export const toFormValues = (patient?: Patient | null, { visit: collection, panels = [] }: Partial<VisitedSample> = {}, doctorId = ''): NewReportValues => ({
  existingPatient: patient ?? null,
  name: collection?.patientName ?? '',
  ...(splitPatientAge(collection?.patientAge) ?? { age: '', ageUnit: 'YRS' as const }),
  dateOfBirth: '',
  sex: collection && collection.patientSex !== 'UNSPECIFIED' ? collection.patientSex : '',
  phone: collection?.patientPhone ?? '',
  refByDoctorId: doctorId,
  remarks: '',
  panelIds: panels.filter(({ name }) => collection?.testNames.includes(name)).map(({ id }) => id),
  discount: undefined,
  // Taken at the door: it becomes a payment on the bill now.
  paymentMode: collection?.advanceAmount ? 'ADVANCE' : 'LATER',
  advance: collection?.advanceAmount ? Number(collection.advanceAmount) : undefined,
  paymentMethod: COUNTER_METHODS.find((method) => method === collection?.advanceMethod) ?? 'CASH',
});

/** Never more than the bill, also when a test is removed after the advance was typed. */
export const amountPaidNow = ({ paymentMode, advance = 0 }: Pick<NewReportValues, 'paymentMode' | 'advance'>, netTotal: number): number =>
  paymentMode === 'FULL' ? netTotal : paymentMode === 'ADVANCE' ? Math.min(advance, netTotal) : 0;

export const toCreatePatientRequest = (values: NewReportValues): CreatePatientRequest => ({
  name: values.name,
  ...(values.dateOfBirth ? { dateOfBirth: values.dateOfBirth } : { age: `${Number(values.age)} ${values.ageUnit}` }),
  sex: values.sex || undefined,
  phone: toIndianMobile(values.phone),
});

export const toCreateReportRequest = (
  values: NewReportValues,
  patientId: string,
  bill: { discount: number; netTotal: number },
  collectionId?: string,
): CreateReportRequest => {
  const paidAmount = amountPaidNow(values, bill.netTotal);
  return {
    patientId,
    collectionId,
    refByDoctorId: values.refByDoctorId || null,
    panelIds: values.panelIds,
    remarks: values.remarks || null,
    billing: {
      discount: bill.discount,
      paidAmount,
      paymentMethod: paidAmount > 0 ? values.paymentMethod : undefined,
    },
  };
};
