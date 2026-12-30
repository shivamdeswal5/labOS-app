'use client';

import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChoiceField } from '@/components/form/choice-field';
import { FormError } from '@/components/form/form-error';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import type { Patient } from '@/features/patients/patients.interface';
import { useUpdatePatient } from '@/features/patients/update-patient/use-update-patient';
import { todayInIndia } from '@/lib/formatters';
import { AGE_UNIT_OPTIONS, SEX_OPTIONS } from '@/lib/patient-options';
import { toFormValues, toUpdatePatientRequest } from './edit-patient-drawer.formatter';
import { editPatientSchema, type EditPatientValues } from './edit-patient-drawer.schema';

export function EditPatientDrawer({ patient, onClose }: { patient: Patient; onClose: () => void }) {
  const updatePatient = useUpdatePatient();
  const before = toFormValues(patient);
  const { control, handleSubmit } = useForm<EditPatientValues>({ resolver: zodResolver(editPatientSchema), defaultValues: before });
  const dateOfBirth = useWatch({ control, name: 'dateOfBirth' });

  const save = handleSubmit((values) =>
    updatePatient.mutate({ id: patient.id, data: toUpdatePatientRequest(values, before) }, { onSuccess: onClose }),
  );

  return (
    <Drawer isOpen onClose={onClose} title="Edit details" isFullOnPhone>
      <form onSubmit={save} noValidate className="space-y-5 pt-1">
        <TextField control={control} name="name" label="Name" autoComplete="off" />
        <ChoiceField control={control} name="sex" label="Sex" options={SEX_OPTIONS} />
        <TextField control={control} name="dateOfBirth" label="Date of birth, if known" type="date" max={todayInIndia()} />
        {!dateOfBirth && (
          <div className="grid grid-cols-2 items-start gap-3">
            <TextField control={control} name="age" label="Or age" inputMode="numeric" maxLength={3} autoComplete="off" />
            <SelectField control={control} name="ageUnit" label="Age in" options={AGE_UNIT_OPTIONS} />
          </div>
        )}
        <TextField control={control} name="phone" label="Phone" type="tel" autoComplete="off" />
        <TextField control={control} name="address" label="Address" autoComplete="off" />
        <p className="rounded-[14px] bg-caution-wash px-4 py-3.5 text-caution">
          Reports that are already signed keep the old details. For reports not signed yet, check the normal ranges again if you change age or sex.
        </p>
        <DrawerFoot>
          <FormError title="The details were not saved" error={updatePatient.error} />
          <Button type="submit" disabled={updatePatient.isPending} className="w-full">
            {updatePatient.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DrawerFoot>
      </form>
    </Drawer>
  );
}
