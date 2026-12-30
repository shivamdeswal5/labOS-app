'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { FormError } from '@/components/form/form-error';
import { PasswordField } from '@/components/form/password-field';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import { useChangePassword } from '@/features/auth/change-password/use-change-password';

/** The same rules as when signing up. */
const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Type your current password'),
  newPassword: z
    .string()
    .min(8, 'Use at least 8 characters')
    .regex(/[A-Z]/, 'Use at least one capital letter')
    .regex(/[0-9]/, 'Use at least one number'),
});
type PasswordValues = z.infer<typeof passwordSchema>;

interface ChangePasswordDrawerProps {
  email: string;
  onClose: () => void;
  onChanged: () => void;
}

export function ChangePasswordDrawer({ email, onClose, onChanged }: ChangePasswordDrawerProps) {
  const changePassword = useChangePassword();
  const { control, handleSubmit } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '' },
  });
  const save = handleSubmit((values) => changePassword.mutate({ email, ...values }, { onSuccess: onChanged }));

  return (
    <Drawer isOpen onClose={onClose} title="Change password">
      <form onSubmit={save} noValidate className="space-y-5 pt-1">
        <PasswordField control={control} name="currentPassword" label="Password now" autoComplete="current-password" />
        <PasswordField control={control} name="newPassword" label="New password" autoComplete="new-password" />
        <DrawerFoot>
          <FormError title="Your password was not changed" error={changePassword.error} />
          <Button type="submit" disabled={changePassword.isPending} className="w-full">
            {changePassword.isPending ? 'Saving…' : 'Change password'}
          </Button>
        </DrawerFoot>
      </form>
    </Drawer>
  );
}
