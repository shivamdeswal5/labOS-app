import type { Patient } from '@/features/patients/patients.interface';
import type { UpdatePatientRequest } from '@/features/patients/update-patient/update-patient.interface';
import { ageForForm } from '@/lib/patient-age';
import { toIndianMobile } from '@/lib/phone';
import type { EditPatientValues } from './edit-patient-drawer.schema';

export const toFormValues = ({ name, sex, age, dateOfBirth, isBirthDateEstimated, phone, address }: Patient): EditPatientValues => ({
  name,
  sex: sex ?? '',
  dateOfBirth: isBirthDateEstimated ? '' : (dateOfBirth?.slice(0, 10) ?? ''),
  ...(isBirthDateEstimated ? ageForForm(age) : { age: '', ageUnit: 'YRS' as const }),
  phone: phone ?? '',
  address: address ?? '',
});

/** The age is sent only when it was changed: saving the same one again would move the estimated birthday to today. */
export function toUpdatePatientRequest(values: EditPatientValues, before: EditPatientValues): UpdatePatientRequest {
  const isAgeChanged = values.age !== before.age || values.ageUnit !== before.ageUnit;
  return {
    name: values.name,
    sex: values.sex || undefined,
    phone: toIndianMobile(values.phone),
    address: values.address || null,
    ...(values.dateOfBirth
      ? { dateOfBirth: values.dateOfBirth }
      : (isAgeChanged || before.dateOfBirth) && { age: `${Number(values.age)} ${values.ageUnit}` }),
  };
}
