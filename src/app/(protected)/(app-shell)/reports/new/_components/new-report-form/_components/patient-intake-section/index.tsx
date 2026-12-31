'use client';
'use no memo';

import { useWatch, type Control, type UseFormSetValue } from 'react-hook-form';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { useSearchPatients } from '@/features/patients/list-patients/use-list-patients';
import type { Patient } from '@/features/patients/patients.interface';
import { useListDoctors } from '@/features/referrals/list-doctors/use-list-doctors';
import { todayInIndia } from '@/lib/formatters';
import { toIndianMobile } from '@/lib/phone';
import type { NewReportValues } from '../../new-report-form.schema';
import { AGE_UNIT_OPTIONS, SEX_OPTIONS } from '@/lib/patient-options';
import { PatientSearch } from '@/components/shared/patient-search';
import { PhoneMatches } from '@/components/shared/phone-matches';
import { SelectedPatientCard } from './_components/selected-patient-card';

interface PatientIntakeSectionProps {
  control: Control<NewReportValues>;
  setValue: UseFormSetValue<NewReportValues>;
}

export function PatientIntakeSection({ control, setValue }: PatientIntakeSectionProps) {
  const [existingPatient, phone, dateOfBirth] = useWatch({ control, name: ['existingPatient', 'phone', 'dateOfBirth'] });
  const typedMobile = existingPatient ? null : toIndianMobile(phone);
  const { patients: phoneMatches = [] } = useSearchPatients(typedMobile?.slice(-10) ?? '');
  const { data: doctors = [], error: doctorsError } = useListDoctors();

  const selectPatient = (patient: Patient | null) =>
    setValue('existingPatient', patient, { shouldDirty: true, shouldValidate: false });

  return (
    <section className="space-y-5 rounded-2xl bg-card p-4 shadow-sheet sm:p-7">
      <h2 className="text-xl font-semibold tracking-tight max-sm:sr-only">Patient</h2>

      {existingPatient ? (
        <SelectedPatientCard patient={existingPatient} onClear={() => selectPatient(null)} />
      ) : (
        <>
          <PatientSearch onSelect={selectPatient} noMatchHint="Fill in the form to register them." />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-12">
            <TextField control={control} name="name" label="Full name" required className="col-span-2 sm:col-span-7" />
            <TextField control={control} name="phone" label="Mobile" type="tel" placeholder="98765 43210" className="col-span-2 sm:col-span-5" />
            <TextField
              control={control}
              name="age"
              label="Age"
              required={!dateOfBirth}
              disabled={Boolean(dateOfBirth)}
              inputMode="numeric"
              maxLength={3}
              className="sm:col-span-2"
            />
            <SelectField control={control} name="ageUnit" label="Age in" options={AGE_UNIT_OPTIONS} disabled={Boolean(dateOfBirth)} className="sm:col-span-2" />
            <SelectField control={control} name="sex" label="Sex" required options={SEX_OPTIONS} placeholder="Choose…" className="col-span-2 sm:col-span-3" />
            <TextField
              control={control}
              name="dateOfBirth"
              type="date"
              label="Date of birth, if known"
              max={todayInIndia()}
              hint="Best for babies: used instead of the age."
              className="col-span-2 sm:col-span-5"
            />
          </div>
          <PhoneMatches patients={phoneMatches} onSelect={selectPatient} />
        </>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          control={control}
          name="refByDoctorId"
          label="Doctor who sent them"
          placeholder="No doctor, came directly"
          options={doctors.map((doctor) => ({
            value: doctor.id,
            label: doctor.clinic ? `${doctor.name} (${doctor.clinic})` : doctor.name,
          }))}
          hint={doctorsError ? `Doctors could not be loaded: ${doctorsError.message}` : undefined}
        />
        <TextField
          control={control}
          name="remarks"
          label="Note for the lab"
          placeholder="For example, fasting since 10 pm"
        />
      </div>
    </section>
  );
}
