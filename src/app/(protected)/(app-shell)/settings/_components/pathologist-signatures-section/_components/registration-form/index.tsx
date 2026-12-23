'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { useUpdateMemberRegistration } from '@/features/labs/update-member-registration/use-update-member-registration';
import { registrationSchema, type RegistrationValues } from './registration-form.schema';

interface RegistrationFormProps {
  memberId: string;
  currentNumber: string | null;
  onDone: () => void;
}

/** The owner sets the medical council registration number that a signer needs. */
export function RegistrationForm({ memberId, currentNumber, onDone }: RegistrationFormProps) {
  const updateRegistration = useUpdateMemberRegistration();
  const { control, handleSubmit } = useForm<RegistrationValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { councilRegistrationNumber: currentNumber ?? '' },
  });

  const onSubmit = handleSubmit(({ councilRegistrationNumber }) => {
    updateRegistration.mutate(
      { memberId, councilRegistrationNumber: councilRegistrationNumber || null },
      { onSuccess: onDone },
    );
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-2">
      {updateRegistration.error && (
        <p role="alert" className="text-[11px] text-destructive">
          {updateRegistration.error.message}
        </p>
      )}
      <TextField
        name="councilRegistrationNumber"
        control={control}
        label="Medical council registration number"
        placeholder="e.g. DMC/R/12345"
        inputClassName="font-mono"
      />
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={updateRegistration.isPending} className="gap-1.5">
          {updateRegistration.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          Save
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={onDone} disabled={updateRegistration.isPending}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
