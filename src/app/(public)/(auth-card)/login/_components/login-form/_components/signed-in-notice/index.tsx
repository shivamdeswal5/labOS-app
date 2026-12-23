import Link from 'next/link';
import { useSignOut } from '@/features/auth/sign-out/use-sign-out';

/** Someone is already signed in on this computer: continue as them, or sign out first. */
export function SignedInNotice({ email }: { email: string }) {
  const logout = useSignOut();

  return (
    <div className="p-3 bg-muted/60 border border-border rounded-xl text-xs space-y-2 mb-4">
      <div className="flex items-center justify-between">
        <span className="text-muted-foreground">Currently signed in as:</span>
        <span className="font-semibold text-foreground truncate max-w-[180px]">{email}</span>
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
  );
}
