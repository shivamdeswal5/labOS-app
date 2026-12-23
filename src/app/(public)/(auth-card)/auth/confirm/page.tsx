import type { Metadata } from 'next';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Open your account — LabOS',
  robots: { index: false },
};

interface ConfirmLinkPageProps {
  searchParams: Promise<{ token_hash?: string; type?: string; next?: string }>;
}

/** The page behind an invite link. Its button uses the single-use link; opening the page alone does not. */
export default async function ConfirmLinkPage({ searchParams }: ConfirmLinkPageProps) {
  const { token_hash: tokenHash, type, next } = await searchParams;

  return (
    <form action="/auth/callback" method="get" className="space-y-5 text-center">
      <div className="space-y-1">
        <h1 className="text-xl font-bold text-foreground">Open your account</h1>
        <p className="text-sm text-muted-foreground">Next you choose the password you will sign in with.</p>
      </div>
      <input type="hidden" name="token_hash" value={tokenHash ?? ''} />
      <input type="hidden" name="type" value={type ?? 'invite'} />
      <input type="hidden" name="next" value={next ?? '/auth/set-password'} />
      <input type="hidden" name="confirmed" value="1" />
      <Button type="submit" size="lg" className="w-full">
        Continue
      </Button>
    </form>
  );
}
