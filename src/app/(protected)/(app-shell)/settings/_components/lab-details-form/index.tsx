'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { TextField } from '@/components/form/text-field';
import type { LabProfile } from '@/features/labs/labs.interface';
import { useUpdateLab } from '@/features/labs/update-lab/use-update-lab';
import { ReportLetterhead } from '@/components/shared/report-letterhead';
import { toPhoneNumbers } from '@/lib/lab-phone-numbers';
import { SectionColumns } from '../section-columns';
import { SaveBar } from '../save-bar';
import { LogoField } from './_components/logo-field';
import { toFormValues, toUpdateLabDto } from './lab-details-form.formatter';
import { labDetailsSchema, type LabDetailsValues } from './lab-details-form.schema';

interface LabDetailsFormProps {
  lab: LabProfile;
}

/** What stands at the top of every report. */
export function LabDetailsForm({ lab }: LabDetailsFormProps) {
  'use no memo';
  const updateLab = useUpdateLab();
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<LabDetailsValues>({ resolver: zodResolver(labDetailsSchema), defaultValues: toFormValues(lab) });

  const { phoneNumbers, ...typed } = useWatch({ control }) as LabDetailsValues;

  const save = handleSubmit((values) => updateLab.mutate(toUpdateLabDto(values), { onSuccess: (saved) => reset(toFormValues(saved)) }));

  return (
    <SectionColumns
      previewTitle="The top of every report"
      preview={
        <div className="rounded-xl bg-white p-5 shadow-raised">
          <ReportLetterhead lab={{ ...lab, ...typed, phoneNumbers: toPhoneNumbers(phoneNumbers) }} />
        </div>
      }
    >
      <form onSubmit={save} noValidate className="space-y-5">
        <TextField control={control} name="name" label="Name of the lab" />
        <TextField control={control} name="address" label="Address" />
        <TextField control={control} name="phoneNumbers" label="Phone numbers" hint="Separate several numbers with a comma." />
        <LogoField control={control} />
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
    </SectionColumns>
  );
}
