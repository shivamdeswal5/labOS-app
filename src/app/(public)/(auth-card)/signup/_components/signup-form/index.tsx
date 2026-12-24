'use client';
'use no memo';

import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { FormError } from '@/components/form/form-error';
import { PasswordField } from '@/components/form/password-field';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { useSignUp } from '@/features/auth/sign-up/use-sign-up';
import { rememberChosenPlan } from '@/lib/chosen-plan';
import { AuthScreen } from '../../../_components/auth-screen';
import { PASSWORD_RULES, PasswordRules } from './_components/password-rules';
import { VerifyEmailNotice } from './_components/verify-email-notice';
import { signupSchema, type SignupSchema } from './signup-form.schema';

export function SignupForm() {
  const searchParams = useSearchParams();
  const signup = useSignUp();

  useEffect(() => rememberChosenPlan(searchParams), [searchParams]);

  const {
    handleSubmit,
    control,
  } = useForm<SignupSchema>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      ownerFullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const [name, email, password, confirmPassword] = useWatch({ control, name: ['ownerFullName', 'email', 'password', 'confirmPassword'] });

  const onSubmit = handleSubmit((values) => signup.mutate(values));

  if (signup.data?.requiresEmailConfirmation) return <VerifyEmailNotice email={signup.variables.email} />;

  return (
    <AuthScreen
      title="Open your lab"
      subtitle="Free for 14 days. No card needed."
      doneParts={[name.trim().length > 1, /^\S+@\S+\.\S+$/.test(email), ...PASSWORD_RULES.map(({ isMet }) => isMet(password)), password !== '' && password === confirmPassword]}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormError title="The account was not created" error={signup.error} />

        <TextField name="ownerFullName" control={control} label="Your full name" autoComplete="name" />

        <TextField name="email" control={control} label="Email" type="email" autoComplete="email" inputMode="email" />

        <PasswordField
          name="password"
          control={control}
          label="Password"
          autoComplete="new-password"
        />

        <PasswordRules password={password} />

        <PasswordField
          name="confirmPassword"
          control={control}
          label="Password again"
          autoComplete="new-password"
        />

        <Button type="submit" disabled={signup.isPending} className="mt-2 h-13 w-full sm:h-13">
          {signup.isPending && <Loader2 className="size-4.5 animate-spin" />}
          {signup.isPending ? 'Opening your account…' : 'Continue'}
        </Button>
        <p className="text-center text-muted-foreground">
          You already have an account?{' '}
          <Link href="/login" className="font-semibold text-primary underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </form>
    </AuthScreen>
  );
}
