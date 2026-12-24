'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { ColorField } from '@/components/form/color-field';
import { FormError } from '@/components/form/form-error';
import { TextField } from '@/components/form/text-field';
import { TextareaField } from '@/components/form/textarea-field';
import { Button } from '@/components/ui/button';
import { toPhoneNumbers } from '@/lib/lab-phone-numbers';
import { REPORT_COLORS } from '@/lib/report-colors';
import type { OnboardingStepProps } from '../onboarding-wizard/onboarding-wizard.interface';
import { StepFrame } from '../step-frame';
import { labProfileStepSchema, type LabProfileStepValues } from './step-lab-profile.schema';
import { useSaveLabProfile } from './use-save-lab-profile';

export function StepLabProfile({ step, saved, onNext }: OnboardingStepProps) {
  const saveLabProfile = useSaveLabProfile();
  const { control, handleSubmit } = useForm<LabProfileStepValues>({
    resolver: zodResolver(labProfileStepSchema),
    defaultValues: {
      name: '',
      address: '',
      phoneNumbers: '',
      accentColor: REPORT_COLORS[0].value,
      tagline: '',
      // Neutral: never pre-fill an accreditation the lab has not claimed.
      footerNote: 'Not valid for medico-legal purposes.',
    },
  });

  const [name, address, phoneNumbers, accentColor, tagline] = useWatch({ control, name: ['name', 'address', 'phoneNumbers', 'accentColor', 'tagline'] });
  const lab = { name, address, phoneNumbers: toPhoneNumbers(phoneNumbers), accentColor, tagline };

  return (
    <form onSubmit={handleSubmit((values) => saveLabProfile.mutate(values, { onSuccess: () => onNext({ lab }) }))} noValidate>
      <StepFrame
        title="Your lab"
        step={step}
        report={{ ...saved, lab }}
        description="This is printed on every report. You can change it later in Settings."
        actions={
          <Button type="submit" disabled={saveLabProfile.isPending} className="h-13 flex-1 sm:h-13">
            {saveLabProfile.isPending ? 'Saving…' : 'Continue'}
          </Button>
        }
      >
        <FormError title="Your lab was not saved" error={saveLabProfile.error} />
        <TextField control={control} name="name" label="Lab name" required autoComplete="organization" />
        <TextField control={control} name="address" label="Address" required autoComplete="street-address" />
        <TextField control={control} name="phoneNumbers" label="Phone numbers" required inputMode="tel" hint="Separate several numbers with a comma." />
        <TextField control={control} name="tagline" label="Line under the lab name" hint="Optional." />
        <ColorField control={control} name="accentColor" label="Colour of the headings on reports" presets={REPORT_COLORS} />
        <TextareaField control={control} name="footerNote" label="Note at the bottom of every report" rows={2} />
      </StepFrame>
    </form>
  );
}
