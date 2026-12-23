'use client';
'use no memo';

import { useState, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { UserPlus, Loader2, CheckCircle2, Mail, Building2 } from 'lucide-react';
import { signupSchema, type SignupSchema } from './signup-form.schema';
import { cn } from '@/lib/utils';
import { PasswordField } from '@/components/form/password-field';
import { TextField } from '@/components/form/text-field';
import { useSignUp } from '@/features/auth/sign-up/use-sign-up';

export function SignupForm() {
  const [emailConfirmRequired, setEmailConfirmRequired] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const searchParams = useSearchParams();
  const signup = useSignUp();

  useEffect(() => {
    if (!searchParams) return;
    const plan = searchParams.get('plan');
    const billing = searchParams.get('billing');

    if (plan && ['STARTER', 'GROWTH', 'SCALE'].includes(plan.toUpperCase())) {
      try {
        sessionStorage.setItem('pathiq_selected_plan', plan.toUpperCase());
      } catch {
        // Safe fallback if storage unavailable
      }
    }
    if (billing && ['MONTHLY', 'YEARLY'].includes(billing.toUpperCase())) {
      try {
        sessionStorage.setItem('pathiq_selected_billing', billing.toUpperCase());
      } catch {
        // Safe fallback if storage unavailable
      }
    }
  }, [searchParams]);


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

  const passwordValue = useWatch({ control, name: 'password' }) ?? '';

  const onSubmit = handleSubmit((values) => {
    setSubmittedEmail(values.email);
    signup.mutate(values, {
      onSuccess: (result) => {
        if (result.requiresEmailConfirmation) {
          setEmailConfirmRequired(true);
        }
      },
    });
  });

  if (emailConfirmRequired) {
    return (
      <div className="text-center space-y-4 py-4">
        <div className="flex justify-center">
          <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Mail className="w-6 h-6 text-primary" />
          </div>
        </div>
        <h2 className="text-lg font-semibold text-foreground">
          Verify your email
        </h2>
        <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
          We sent a verification link to{' '}
          <strong className="text-foreground">{submittedEmail}</strong>.
          Click the link in your inbox to activate your account and start lab onboarding.
        </p>
        <p className="text-xs text-muted-foreground pt-2">
          Already verified?{' '}
          <Link href="/login" className="text-foreground font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {signup.error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs"
        >
          <span className="shrink-0 font-bold">⚠</span>
          <span>{signup.error.message}</span>
        </div>
      )}

      <TextField name="ownerFullName" control={control} label="Full name" autoComplete="name" />

      <TextField name="email" control={control} label="Work email" type="email" autoComplete="email" inputMode="email" />

      <PasswordField
        name="password"
        control={control}
        label="Password"
        placeholder="Min. 8 characters"
        autoComplete="new-password"
      />

      {/* Password strength indicators */}
      {passwordValue && (
        <div className="flex gap-3 text-[11px] px-0.5">
          <span className={cn('flex items-center gap-1', passwordValue.length >= 8 ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-muted-foreground')}>
            <CheckCircle2 className="w-3 h-3" /> 8+ chars
          </span>
          <span className={cn('flex items-center gap-1', /[A-Z]/.test(passwordValue) ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-muted-foreground')}>
            <CheckCircle2 className="w-3 h-3" /> Uppercase
          </span>
          <span className={cn('flex items-center gap-1', /[0-9]/.test(passwordValue) ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-muted-foreground')}>
            <CheckCircle2 className="w-3 h-3" /> Number
          </span>
        </div>
      )}

      <PasswordField
        name="confirmPassword"
        control={control}
        label="Confirm password"
        placeholder="Repeat password"
        autoComplete="new-password"
      />

      {/* Onboarding preview chip */}
      <div className="flex items-center gap-2.5 p-3 rounded-lg bg-muted/50 border border-border text-xs text-muted-foreground">
        <Building2 className="w-4 h-4 text-primary shrink-0" />
        <span>Lab details and test panels are configured in the next onboarding step.</span>
      </div>

      <button
        id="signup-submit-btn"
        type="submit"
        disabled={signup.isPending}
        className={cn(
          'w-full h-10 flex items-center justify-center gap-2 rounded-lg mt-2',
          'bg-primary text-primary-foreground text-sm font-semibold',
          'hover:bg-primary/90 active:scale-[0.99] transition-all shadow-xs',
          'disabled:opacity-50 disabled:cursor-not-allowed',
        )}
      >
        {signup.isPending ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Creating Account…
          </>
        ) : (
          <>
            <UserPlus className="w-4 h-4" />
            Create Account & Continue
          </>
        )}
      </button>

      <p className="text-center text-xs text-muted-foreground pt-2">
        Already registered?{' '}
        <Link href="/login" className="text-foreground font-semibold hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
