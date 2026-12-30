'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useSignOut } from '@/features/auth/sign-out/use-sign-out';
import { useGetProfile } from '@/features/labs/get-profile/use-get-profile';
import { useRBAC } from '@/hooks/use-rbac';
import { useAuthContext } from '@/providers/auth-provider';
import { PlanBadge } from './_components/plan-badge';
import { RolePreviewDialog } from './_components/role-preview-dialog';

/** Who is signed in, their role, and signing out. The owner can also look at the app as another role. */
export function AccountPanel() {
  const { user } = useAuthContext();
  const { data: profile } = useGetProfile();
  const signOut = useSignOut();
  const { canSimulate, isSimulating, roleMeta, resetRole, canAccessRoute } = useRBAC();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div>
        {/* Always the real person, also while looking at the app as another role. */}
        <p className="font-semibold break-words">{profile?.fullName ?? user?.email}</p>
        <p className="text-sm break-words text-muted-foreground">{user?.email}</p>
        {roleMeta && <p className="mt-1 text-sm">{isSimulating ? `You see the app as: ${roleMeta.displayName}` : roleMeta.displayName}</p>}
      </div>
      <PlanBadge />
      <div className="grid gap-2">
        {canAccessRoute('/settings') && (
          <Button asChild variant="outline">
            <Link href="/settings?tab=messages">Messages sent</Link>
          </Button>
        )}
        {canSimulate && (
          <Button
            type="button"
            variant="outline"
            aria-haspopup={isSimulating ? undefined : 'dialog'}
            onClick={isSimulating ? resetRole : () => setIsPreviewOpen(true)}
          >
            {isSimulating ? 'Back to my own role' : 'View as another role'}
          </Button>
        )}
        <Button type="button" variant="outline" onClick={() => signOut.mutate()} disabled={signOut.isPending}>
          {signOut.isPending ? 'Signing out…' : 'Sign out'}
        </Button>
      </div>
      {signOut.error && (
        <p role="alert" className="text-sm text-destructive">
          You are still signed in: {signOut.error.message}
        </p>
      )}
      <RolePreviewDialog isOpen={isPreviewOpen} onClose={() => setIsPreviewOpen(false)} />
    </div>
  );
}
