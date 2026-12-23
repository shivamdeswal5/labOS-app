'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { TextField } from '@/components/form/text-field';
import type { LabProfile } from '@/features/labs/labs.interface';
import { useUpdateLab } from '@/features/labs/update-lab/use-update-lab';
import { SaveBar } from '../save-bar';
import { toFormValues, toUpdateLabDto } from './lab-details-form.formatter';
import { labDetailsSchema, type LabDetailsValues } from './lab-details-form.schema';

interface LabDetailsFormProps {
  lab: LabProfile;
}

export function LabDetailsForm({ lab }: LabDetailsFormProps) {
  const updateLab = useUpdateLab();
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<LabDetailsValues>({ resolver: zodResolver(labDetailsSchema), defaultValues: toFormValues(lab) });

  const save = handleSubmit((values) => updateLab.mutate(toUpdateLabDto(values), { onSuccess: (saved) => reset(toFormValues(saved)) }));

  return (
    <form onSubmit={save} noValidate className="max-w-3xl p-5 space-y-4 bg-card rounded-xl border border-border">
      <TextField control={control} name="name" label="Lab name" required hint="Printed on reports and receipts exactly as written." />
      <TextField control={control} name="address" label="Address" required />
      <TextField control={control} name="phoneNumbers" label="Phone numbers" required hint="Printed on reports. Separate several numbers with a comma." />
      <SaveBar
        isDirty={isDirty}
        isSaving={updateLab.isPending}
        isSaved={updateLab.isSuccess}
        error={updateLab.error}
        onDiscard={() => {
          updateLab.reset();
          reset();
        }}
      />
    </form>
  );
}
