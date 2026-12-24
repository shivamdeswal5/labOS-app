'use client';
'use no memo';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { useAuthContext } from '@/providers/auth-provider';
import { FormError } from '@/components/form/form-error';
import { PasswordField } from '@/components/form/password-field';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { useSignIn } from '@/features/auth/sign-in/use-sign-in';
import { useSendPasswordReset } from '@/features/auth/send-password-reset/use-send-password-reset';
import { AuthScreen } from '../../../_components/auth-screen';
import { SignedInNotice } from './_components/signed-in-notice';
import { loginSchema, type LoginSchema } from './login-form.schema';

interface LoginFormProps {
  isLinkInvalid: boolean;
}

export function LoginForm({ isLinkInvalid }: LoginFormProps) {
  const [forgotSentEmail, setForgotSentEmail] = useState<string | null>(null);
  const { user } = useAuthContext();
  const login = useSignIn();
  const forgotPassword = useSendPasswordReset();

  const {
    control,
    handleSubmit,
    getValues,
    trigger,
  } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const [email, password] = useWatch({ control, name: ['email', 'password'] });

  const onSubmit = handleSubmit((values) => {
    login.mutate(values);
  });

  const handleForgotPassword = async () => {
    setForgotSentEmail(null);
    if (!(await trigger('email'))) return; // shows the email error under the field
    const email = getValues('email');
    forgotPassword.mutate(email, {
      onSuccess: () => setForgotSentEmail(email),
    });
  };

  return (
    <AuthScreen title="Sign in" doneParts={[/^\S+@\S+\.\S+$/.test(email), password !== '']}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {user?.email && <SignedInNotice email={user.email} />}
        {isLinkInvalid && !login.error && !forgotSentEmail && (
          <p role="alert" className="rounded-lg bg-critical-wash px-4 py-3 text-destructive">
            That link has expired or was already used. Ask the lab owner for a new invite, or use “Forgot password?”.
          </p>
        )}
        <FormError title="You are not signed in" error={login.error} />
        <FormError title="The reset link was not sent" error={forgotPassword.error} />
        {forgotSentEmail && (
          <p role="status" className="rounded-lg bg-signed-wash px-4 py-3 text-signed">
            A link to choose a new password is on its way to <strong className="wrap-anywhere">{forgotSentEmail}</strong>. It can take a few minutes.
          </p>
        )}

        <TextField
          name="email"
          control={control}
          label="Email address"
          type="email"
          autoComplete="email"
          autoFocus
          inputMode="email"
        />

        <PasswordField name="password" control={control} label="Password" autoComplete="current-password" />

        <Button type="submit" disabled={login.isPending} className="mt-2 h-13 w-full sm:h-13">
          {login.isPending && <Loader2 className="size-4.5 animate-spin" />}
          {login.isPending ? 'Signing in…' : 'Sign in'}
        </Button>
        <div className="flex flex-wrap justify-between gap-x-5">
          <Button type="button" variant="link" onClick={handleForgotPassword} disabled={forgotPassword.isPending} className="px-0">
            {forgotPassword.isPending ? 'Sending…' : 'Forgot password?'}
          </Button>
          <Button asChild variant="link" className="px-0">
            <Link href="/signup">Open a new lab account</Link>
          </Button>
        </div>
      </form>
    </AuthScreen>
  );
}
