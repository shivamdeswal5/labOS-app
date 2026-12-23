import Link from 'next/link';
import { Mail } from 'lucide-react';

export function VerifyEmailNotice({ email }: { email: string }) {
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
        <strong className="text-foreground">{email}</strong>.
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
