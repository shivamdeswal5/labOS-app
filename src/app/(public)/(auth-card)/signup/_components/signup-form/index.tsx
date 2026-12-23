'use client';
'use no memo';

import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Building2, Loader2, UserPlus } from 'lucide-react';
import { FormError } from '@/components/form/form-error';
import { PasswordField } from '@/components/form/password-field';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { useSignUp } from '@/features/auth/sign-up/use-sign-up';
import { rememberChosenPlan } from '@/lib/chosen-plan';
import { PasswordRules } from './_components/password-rules';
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

  const password = useWatch({ control, name: 'password' });

  const onSubmit = handleSubmit((values) => signup.mutate(values));

  if (signup.data?.requiresEmailConfirmation) return <VerifyEmailNotice email={signup.variables.email} />;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormError title="The account was not created" error={signup.error} />

      <TextField name="ownerFullName" control={control} label="Full name" autoComplete="name" />

      <TextField name="email" control={control} label="Work email" type="email" autoComplete="email" inputMode="email" />

      <PasswordField
        name="password"
        control={control}
        label="Password"
        placeholder="Min. 8 characters"
        autoComplete="new-password"
      />

      <PasswordRules password={password} />

      <PasswordField
        name="confirmPassword"
        control={control}
        label="Confirm password"
        placeholder="Repeat password"
        autoComplete="new-password"
      />
      <div className="flex items-center gap-2.5 p-3 rounded-lg bg-muted/50 border border-border text-xs text-muted-foreground">
        <Building2 className="w-4 h-4 text-primary shrink-0" />
        <span>Lab details and test panels are configured in the next onboarding step.</span>
      </div>

      <Button type="submit" size="lg" disabled={signup.isPending} className="w-full gap-2 mt-2 font-semibold">
        {signup.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
        {signup.isPending ? 'Creating account…' : 'Create account and continue'}
      </Button>

      <p className="text-center text-xs text-muted-foreground pt-2">
        Already registered?{' '}
        <Link href="/login" className="text-foreground font-semibold hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
