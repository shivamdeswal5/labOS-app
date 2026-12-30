'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { useSignOut } from '@/features/auth/sign-out/use-sign-out';
import type { StaffMember } from '@/features/labs/labs.interface';
import { useUpdateProfile } from '@/features/labs/update-profile/use-update-profile';
import { SaveBar } from '../save-bar';
import { ChangePasswordDrawer } from './_components/change-password-drawer';

const accountSchema = z.object({ fullName: z.string().trim().min(2, 'Type your name').max(100, 'The name is too long') });
type AccountValues = z.infer<typeof accountSchema>;

export function AccountSection({ profile, email }: { profile: StaffMember; email: string }) {
  const updateProfile = useUpdateProfile();
  const signOut = useSignOut();
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const [isPasswordChanged, setIsPasswordChanged] = useState(false);
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<AccountValues>({ resolver: zodResolver(accountSchema), defaultValues: { fullName: profile.fullName } });
  const save = handleSubmit((values) => updateProfile.mutate(values, { onSuccess: ({ fullName }) => reset({ fullName }) }));

  return (
    <div className="max-w-md space-y-7">
      <form onSubmit={save} noValidate className="space-y-5">
        <TextField control={control} name="fullName" label="Your name" hint="Printed on reports you sign." autoComplete="name" />
        <SaveBar
          isDirty={isDirty}
          isSaving={updateProfile.isPending}
          isSaved={updateProfile.isSuccess}
          error={updateProfile.error}
          onDiscard={() => {
            updateProfile.reset();
            reset();
          }}
        />
      </form>
      <div className="border-t border-line pt-6">
        <p className="text-sm font-semibold">Email you sign in with</p>
        <p className="wrap-anywhere">{email}</p>
      </div>
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2.5">
          <Button type="button" variant="outline" onClick={() => setIsPasswordOpen(true)}>
            Change password
          </Button>
          <Button type="button" variant="outline" onClick={() => signOut.mutate()} disabled={signOut.isPending} className="text-destructive">
            {signOut.isPending ? 'Signing out…' : 'Sign out'}
          </Button>
        </div>
        {isPasswordChanged && (
          <p role="status" className="font-semibold text-signed">
            Your password is changed.
          </p>
        )}
        {signOut.error && (
          <p role="alert" className="text-destructive">
            You are still signed in: {signOut.error.message}
          </p>
        )}
      </div>
      {isPasswordOpen && (
        <ChangePasswordDrawer
          email={email}
          onClose={() => setIsPasswordOpen(false)}
          onChanged={() => {
            setIsPasswordOpen(false);
            setIsPasswordChanged(true);
          }}
        />
      )}
    </div>
  );
}
