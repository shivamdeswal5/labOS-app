'use client';
'use no memo';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { LogIn, Loader2 } from 'lucide-react';
import { useAuthContext } from '@/providers/auth-provider';
import { FormError } from '@/components/form/form-error';
import { PasswordField } from '@/components/form/password-field';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { useSignIn } from '@/features/auth/sign-in/use-sign-in';
import { useSendPasswordReset } from '@/features/auth/send-password-reset/use-send-password-reset';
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
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {user?.email && <SignedInNotice email={user.email} />}
      {isLinkInvalid && !login.error && !forgotSentEmail && (
        <p role="alert" className="px-3.5 py-2.5 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs">
          That link has expired or was already used. Ask the lab owner for a new invite, or use “Forgot password?”.
        </p>
      )}
      <FormError title="You are not signed in" error={login.error} />
      <FormError title="The reset link was not sent" error={forgotPassword.error} />
      {forgotSentEmail && (
        <div
          role="status"
          className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs"
        >
          <span className="shrink-0 font-bold">✓</span>
          <span>Password reset link sent to <strong>{forgotSentEmail}</strong>.</span>
        </div>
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

      <div className="space-y-1.5">
        <PasswordField name="password" control={control} label="Password" autoComplete="current-password" />
        <button
          type="button"
          onClick={handleForgotPassword}
          disabled={forgotPassword.isPending}
          className="text-xs text-muted-foreground hover:text-foreground font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-colors hover:underline"
        >
          {forgotPassword.isPending ? 'Sending…' : 'Forgot password?'}
        </button>
      </div>
      <Button type="submit" size="lg" disabled={login.isPending} className="w-full gap-2 mt-2 font-semibold">
        {login.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
        {login.isPending ? 'Signing in…' : 'Sign in'}
      </Button>
      <p className="text-center text-xs text-muted-foreground pt-2">
        New lab?{' '}
        <Link
          href="/signup"
          className="text-foreground font-semibold hover:underline"
        >
          Register your diagnostic lab
        </Link>
      </p>
    </form>
  );
}
