'use client';

import type { ReactNode } from 'react';
import { Check, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSignOut } from '@/features/auth/sign-out/use-sign-out';
import { cn } from '@/lib/utils';
import { useAuthContext } from '@/providers/auth-provider';

interface OnboardingLayoutProps {
  steps: string[];
  currentStep: number;
  children: ReactNode;
}

export function OnboardingLayout({ steps, currentStep, children }: OnboardingLayoutProps) {
  const { user } = useAuthContext();
  const signOut = useSignOut();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="h-14 px-4 sm:px-6 flex items-center justify-between gap-4 border-b border-border bg-card">
        <span className="text-sm font-semibold text-foreground">LabOS setup</span>
        <div className="flex items-center gap-3 min-w-0">
          <span className="hidden sm:block truncate text-xs text-muted-foreground">{user?.email}</span>
          <Button type="button" variant="outline" size="sm" onClick={() => signOut.mutate()} disabled={signOut.isPending} className="gap-1.5">
            <LogOut className="w-3.5 h-3.5" />
            {signOut.isPending ? 'Signing out…' : 'Sign out'}
          </Button>
        </div>
      </header>
      {signOut.error && (
        <p role="alert" className="px-6 py-2 text-xs text-destructive">
          You are still signed in: {signOut.error.message}
        </p>
      )}

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-6 space-y-6">
        <ol className="flex flex-wrap gap-x-6 gap-y-2">
          {steps.map((title, index) => (
            <li
              key={title}
              aria-current={index === currentStep ? 'step' : undefined}
              className={cn('flex items-center gap-2 text-xs font-semibold', index === currentStep ? 'text-foreground' : 'text-muted-foreground')}
            >
              <span
                className={cn(
                  'w-6 h-6 rounded-full flex items-center justify-center border',
                  index <= currentStep ? 'bg-primary border-primary text-primary-foreground' : 'border-border',
                )}
              >
                {index < currentStep ? <Check className="w-3.5 h-3.5" /> : index + 1}
              </span>
              {title}
            </li>
          ))}
        </ol>
        <div className="bg-card border border-border rounded-2xl shadow-sm">{children}</div>
      </main>
    </div>
  );
}
