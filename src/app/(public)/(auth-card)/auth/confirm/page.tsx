import type { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import { AuthScreen } from '../../_components/auth-screen';

export const metadata: Metadata = {
  title: 'Open your account — Pathiq',
  robots: { index: false },
};

interface ConfirmLinkPageProps {
  searchParams: Promise<{ token_hash?: string; type?: string; next?: string }>;
}

/** The page behind an invite link. Its button uses the single-use link; opening the page alone does not. */
export default async function ConfirmLinkPage({ searchParams }: ConfirmLinkPageProps) {
  const { token_hash: tokenHash, type, next } = await searchParams;

  return (
    <AuthScreen title="Open your account" subtitle="Next you choose the password you will sign in with.">
      <form action="/auth/callback" method="get">
        <input type="hidden" name="token_hash" value={tokenHash ?? ''} />
        <input type="hidden" name="type" value={type ?? 'invite'} />
        <input type="hidden" name="next" value={next ?? '/auth/set-password'} />
        <input type="hidden" name="confirmed" value="1" />
        <Button type="submit" className="h-13 w-full sm:h-13">
          Continue
        </Button>
      </form>
    </AuthScreen>
  );
}
