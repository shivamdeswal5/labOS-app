import type { Metadata } from 'next';
import { KeyRound } from 'lucide-react';
import { SetPasswordForm } from './_components/set-password-form';

export const metadata: Metadata = {
  title: 'Choose your password — LabOS',
};

export default function SetPasswordPage() {
  return (
    <>
      <div className="text-center mb-6">
        <div className="flex justify-center mb-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <KeyRound className="w-5 h-5 text-primary" />
          </div>
        </div>
        <h1 className="text-xl font-bold text-foreground tracking-tight">Choose your password</h1>
        <p className="text-xs text-muted-foreground mt-1">
          You will use it with your email to sign in next time.
        </p>
      </div>
      <SetPasswordForm />
    </>
  );
}
