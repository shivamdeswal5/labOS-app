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
import { PhoneMatches } from './_components/phone-matches';
import { SelectedPatientCard } from './_components/selected-patient-card';

interface PatientIntakeSectionProps {
  control: Control<NewReportValues>;
  setValue: UseFormSetValue<NewReportValues>;
}

export function PatientIntakeSection({ control, setValue }: PatientIntakeSectionProps) {
  const [existingPatient, phone, dateOfBirth] = useWatch({ control, name: ['existingPatient', 'phone', 'dateOfBirth'] });
  const typedMobile = existingPatient ? null : toIndianMobile(phone);
  const { data: phoneMatches = [] } = useSearchPatients(typedMobile?.slice(-10) ?? '');
  const { data: doctors = [], error: doctorsError } = useListDoctors();

  const selectPatient = (patient: Patient | null) =>
    setValue('existingPatient', patient, { shouldDirty: true, shouldValidate: false });

  return (
    <section className="bg-card rounded-xl p-4 sm:p-6 border border-border elevation-flat space-y-5">
      <div className="flex items-center gap-3 pb-4 border-b border-border">
        <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs">
          01
        </div>
        <div>
          <h2 className="text-base font-semibold text-foreground">Patient Details</h2>
          <p className="text-xs text-muted-foreground">The sample number is assigned when you register</p>
        </div>
      </div>

      {existingPatient ? (
        <SelectedPatientCard patient={existingPatient} onClear={() => selectPatient(null)} />
      ) : (
        <>
          <PatientSearch onSelect={selectPatient} noMatchHint="Fill in the form to register them." />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
            <TextField control={control} name="name" label="Patient full name" required className="lg:col-span-4" />
            <TextField
              control={control}
              name="age"
              label="Age"
              required={!dateOfBirth}
              disabled={Boolean(dateOfBirth)}
              inputMode="numeric"
              maxLength={3}
              className="lg:col-span-1"
            />
            <SelectField control={control} name="ageUnit" label="Age in" options={AGE_UNIT_OPTIONS} disabled={Boolean(dateOfBirth)} className="lg:col-span-2" />
            <SelectField control={control} name="sex" label="Sex" required options={SEX_OPTIONS} className="lg:col-span-2" />
            <TextField
              control={control}
              name="phone"
              label="Mobile"
              type="tel"
              placeholder="98765 43210"
              className="lg:col-span-3"
            />
            <TextField
              control={control}
              name="dateOfBirth"
              type="date"
              label="Date of birth, if known"
              max={todayInIndia()}
              hint="Best for babies and children: used instead of the age."
              className="lg:col-span-4"
            />
          </div>
          <PhoneMatches patients={phoneMatches} onSelect={selectPatient} />
        </>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <SelectField
          control={control}
          name="refByDoctorId"
          label="Referring doctor"
          placeholder="Self / walk-in"
          options={doctors.map((doctor) => ({
            value: doctor.id,
            label: doctor.clinic ? `${doctor.name} (${doctor.clinic})` : doctor.name,
          }))}
          hint={doctorsError ? `Doctors could not be loaded: ${doctorsError.message}` : undefined}
          className="lg:col-span-7"
        />
        <TextField
          control={control}
          name="remarks"
          label="Notes"
          placeholder="For example: fasting 10 h, collected 08:30"
          className="lg:col-span-5"
        />
      </div>
    </section>
  );
}
