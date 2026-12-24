'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { FormError } from '@/components/form/form-error';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { useUpdateProfile } from '@/features/labs/update-profile/use-update-profile';
import { useAuthContext } from '@/providers/auth-provider';
import type { OnboardingStepProps } from '../onboarding-wizard/onboarding-wizard.interface';
import { StepFrame } from '../step-frame';
import { SignatureField } from './_components/signature-field';
import { QUALIFICATION_OPTIONS } from './step-pathologist.constants';
import { pathologistStepSchema, type PathologistStepValues } from './step-pathologist.schema';

/** For an owner who signs reports. One who does not skips it and invites a pathologist later. */
export function StepPathologist({ step, saved, onNext, onBack }: OnboardingStepProps) {
  const { user } = useAuthContext();
  const updateProfile = useUpdateProfile();
  const { control, handleSubmit } = useForm<PathologistStepValues>({
    resolver: zodResolver(pathologistStepSchema),
    defaultValues: {
      fullName: typeof user?.user_metadata.full_name === 'string' ? user.user_metadata.full_name : '',
      qualification: '',
      councilRegistrationNumber: '',
      signatureUrl: null,
    },
  });

  const [fullName, qualification, signatureUrl, councilRegistrationNumber] = useWatch({
    control,
    name: ['fullName', 'qualification', 'signatureUrl', 'councilRegistrationNumber'],
  });
  const signer = { fullName, qualification, signatureUrl, councilRegistrationNumber };

  return (
    <form onSubmit={handleSubmit((values) => updateProfile.mutate(values, { onSuccess: () => onNext({ signer }) }))} noValidate>
      <StepFrame
        title="Who signs"
        step={step}
        onBack={onBack}
        report={{ ...saved, signer }}
        description="A report cannot go out without a signature. If someone else signs, do this later and add them under Settings."
        actions={
          <>
            <Button type="submit" disabled={updateProfile.isPending} className="h-13 flex-1 sm:h-13">
              {updateProfile.isPending ? 'Saving…' : 'I sign: save and continue'}
            </Button>
            <Button type="button" variant="outline" onClick={() => onNext({ signer: undefined })} className="h-13 sm:h-13">
              Do this later
            </Button>
          </>
        }
      >
        <FormError title="Your details were not saved" error={updateProfile.error} />
        <TextField control={control} name="fullName" label="Your full name" required autoComplete="name" hint="As it is printed under your signature." />
        <SelectField control={control} name="qualification" label="Qualification" required options={QUALIFICATION_OPTIONS} placeholder="Choose…" />
        <TextField
          control={control}
          name="councilRegistrationNumber"
          label="Medical council registration number"
          hint="You can only sign reports once this is filled in. You can also add it later in Settings."
        />
        <SignatureField control={control} />
      </StepFrame>
    </form>
  );
}
