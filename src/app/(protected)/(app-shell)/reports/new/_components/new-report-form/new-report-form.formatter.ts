import type { CollectionRequest } from '@/features/collections/collections.interface';
import type { CreatePatientRequest } from '@/features/patients/create-patient/create-patient.interface';
import type { Patient } from '@/features/patients/patients.interface';
import type { CreateReportRequest } from '@/features/reports/create-report/create-report.interface';
import { splitPatientAge } from '@/lib/patient-age';
import { toIndianMobile } from '@/lib/phone';
import type { NewReportValues } from './new-report-form.schema';

export const toFormValues = (patient?: Patient | null, collection?: CollectionRequest): NewReportValues => ({
  existingPatient: patient ?? null,
  name: collection?.patientName ?? '',
  ...(splitPatientAge(collection?.patientAge) ?? { age: '', ageUnit: 'YRS' as const }),
  dateOfBirth: '',
  sex: collection && collection.patientSex !== 'UNSPECIFIED' ? collection.patientSex : 'MALE',
  phone: collection?.patientPhone ?? '',
  refByDoctorId: '',
  remarks: '',
  panelIds: [],
  discount: undefined,
  paymentMode: 'PAID',
  paymentMethod: 'UPI',
});

export const toCreatePatientRequest = (values: NewReportValues): CreatePatientRequest => ({
  name: values.name,
  ...(values.dateOfBirth ? { dateOfBirth: values.dateOfBirth } : { age: `${Number(values.age)} ${values.ageUnit}` }),
  sex: values.sex,
  phone: toIndianMobile(values.phone),
});

export const toCreateReportRequest = (
  values: NewReportValues,
  patientId: string,
  bill: { discount: number; netTotal: number },
): CreateReportRequest => {
  const isPaid = values.paymentMode === 'PAID';
  return {
    patientId,
    refByDoctorId: values.refByDoctorId || null,
    panelIds: values.panelIds,
    remarks: values.remarks || null,
    billing: {
      discount: bill.discount,
      paymentMethod: isPaid ? values.paymentMethod : undefined,
      paymentStatus: isPaid ? 'PAID' : 'UNPAID',
      paidAmount: isPaid ? bill.netTotal : 0,
    },
  };
};
