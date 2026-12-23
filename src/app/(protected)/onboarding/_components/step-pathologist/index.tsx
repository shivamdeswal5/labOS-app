'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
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
export function StepPathologist({ onNext, onBack }: OnboardingStepProps) {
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

  return (
    <form onSubmit={handleSubmit((values) => updateProfile.mutate(values, { onSuccess: onNext }))} noValidate>
      <StepFrame
        title="Do you sign reports yourself?"
        description="If someone else signs, skip this and add them later in Settings → Team."
        actions={
          <>
            <Button type="button" variant="outline" onClick={onBack} className="mr-auto">
              Back
            </Button>
            <Button type="button" variant="outline" onClick={onNext}>
              I do not sign reports
            </Button>
            <Button type="submit" disabled={updateProfile.isPending}>
              {updateProfile.isPending ? 'Saving…' : 'Save and continue'}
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
          hint="You can only sign reports once this is filled in. You can also add it later in Settings → Signatures."
        />
        <SignatureField control={control} />
      </StepFrame>
    </form>
  );
}
