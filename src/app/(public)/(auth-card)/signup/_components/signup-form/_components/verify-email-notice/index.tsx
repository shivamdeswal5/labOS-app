import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { AuthScreen } from '../../../../../_components/auth-screen';

export function VerifyEmailNotice({ email }: { email: string }) {
  return (
    <AuthScreen
      title="Check your email"
      subtitle={
        <>
          Open the link we sent to <strong className="wrap-anywhere text-foreground">{email}</strong> to finish. It can take a few minutes.
        </>
      }
      doneParts={[true]}
    >
      <Button asChild variant="link" className="px-0">
        <Link href="/login">Back to sign in</Link>
      </Button>
    </AuthScreen>
  );
}
