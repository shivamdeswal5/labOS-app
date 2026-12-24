import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useSignOut } from '@/features/auth/sign-out/use-sign-out';

/** Someone is already signed in on this computer: continue as them, or sign out first. */
export function SignedInNotice({ email }: { email: string }) {
  const logout = useSignOut();

  return (
    <div className="space-y-1 rounded-xl bg-secondary p-4">
      <p>
        You are signed in as <strong className="wrap-anywhere">{email}</strong>.
      </p>
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <Button asChild variant="link" className="px-0">
          <Link href="/">Continue to Today</Link>
        </Button>
        <Button type="button" variant="link" onClick={() => logout.mutate()} disabled={logout.isPending} className="px-0">
          {logout.isPending ? 'Signing out…' : 'Sign out'}
        </Button>
      </div>
    </div>
  );
}
