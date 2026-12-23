'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { PasswordField } from '@/components/form/password-field';
import { Button } from '@/components/ui/button';
import { useSetPassword } from '@/features/auth/set-password/use-set-password';
import { setPasswordSchema, type SetPasswordValues } from './set-password-form.schema';

/** Lets someone who arrived through an invite or password-reset link choose the password they will use from now on. */
export function SetPasswordForm() {
  const setPassword = useSetPassword();
  const { control, handleSubmit } = useForm<SetPasswordValues>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onSubmit = handleSubmit(({ password }) => setPassword.mutate(password));

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {setPassword.error && (
        <p role="alert" className="text-xs text-destructive">
          {setPassword.error.message}
        </p>
      )}
      <PasswordField name="password" control={control} label="New password" autoComplete="new-password" autoFocus />
      <PasswordField name="confirmPassword" control={control} label="Confirm password" autoComplete="new-password" />
      <Button type="submit" size="lg" disabled={setPassword.isPending} className="w-full gap-2">
        {setPassword.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
        Save password and continue
      </Button>
    </form>
  );
}
