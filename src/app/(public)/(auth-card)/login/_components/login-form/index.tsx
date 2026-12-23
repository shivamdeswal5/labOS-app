'use client';
'use no memo';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { LogIn, Loader2 } from 'lucide-react';
import { loginSchema, type LoginSchema } from './login-form.schema';
import { useAuthContext } from '@/providers/auth-provider';
import { cn } from '@/lib/utils';
import { PasswordField } from '@/components/form/password-field';
import { TextField } from '@/components/form/text-field';
import { useSignIn } from '@/features/auth/sign-in/use-sign-in';
import { useSendPasswordReset } from '@/features/auth/send-password-reset/use-send-password-reset';
import { useSignOut } from '@/features/auth/sign-out/use-sign-out';

interface LoginFormProps {
  isLinkInvalid: boolean;
}

export function LoginForm({ isLinkInvalid }: LoginFormProps) {
  const [forgotSentEmail, setForgotSentEmail] = useState<string | null>(null);
  const { user } = useAuthContext();
  const login = useSignIn();
  const logout = useSignOut();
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
      {/* Active account switcher badge */}
      {user && (
        <div className="p-3 bg-muted/60 border border-border rounded-xl text-xs space-y-2 mb-4">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Currently signed in as:</span>
            <span className="font-semibold text-foreground truncate max-w-[180px]">{user.email}</span>
          </div>
          <div className="flex items-center justify-between pt-1 border-t border-border/40">
            <Link href="/" className="text-primary hover:underline font-medium">
              Continue to Dashboard →
            </Link>
            <button
              type="button"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="text-destructive hover:underline font-medium"
            >
              {logout.isPending ? 'Signing out...' : 'Sign Out'}
            </button>
          </div>
        </div>
      )}
      {isLinkInvalid && !login.error && !forgotSentEmail && (
        <p role="alert" className="px-3.5 py-2.5 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs">
          That link has expired or was already used. Ask the lab owner for a new invite, or use “Forgot password?”.
        </p>
      )}

      {/* Sign-in or reset-email error */}
      {(login.error || forgotPassword.error) && (
        <div
          role="alert"
          className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs"
        >
          <span className="shrink-0 font-bold">⚠</span>
          <span>{(login.error ?? forgotPassword.error)?.message}</span>
        </div>
      )}

      {/* Forgot password confirmation */}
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

      {/* Submit */}
      <button
        id="login-submit-btn"
        type="submit"
        disabled={login.isPending}
        className={cn(
          'w-full h-10 flex items-center justify-center gap-2 rounded-lg mt-2',
          'bg-primary text-primary-foreground text-sm font-semibold',
          'hover:bg-primary/90 active:scale-[0.99] transition-all shadow-xs',
          'disabled:opacity-50 disabled:cursor-not-allowed',
        )}
      >
        {login.isPending ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Signing in…
          </>
        ) : (
          <>
            <LogIn className="w-4 h-4" />
            Sign in to Workstation
          </>
        )}
      </button>

      {/* Signup link */}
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
