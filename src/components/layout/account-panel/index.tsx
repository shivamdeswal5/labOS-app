'use client';

import { useState } from 'react';
import { LogOut, RotateCcw, UserCog } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSignOut } from '@/features/auth/sign-out/use-sign-out';
import { useGetProfile } from '@/features/labs/get-profile/use-get-profile';
import { useRBAC } from '@/hooks/use-rbac';
import { cn } from '@/lib/utils';
import { useAuthContext } from '@/providers/auth-provider';
import { RolePreviewDialog } from './_components/role-preview-dialog';

interface AccountPanelProps {
  isCollapsed?: boolean;
}

const initialsOf = (name: string) =>
  name
    .split(' ')
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

/** Who is signed in, their role, and signing out. The owner can also look at the app as another role. */
export function AccountPanel({ isCollapsed = false }: AccountPanelProps) {
  const { user } = useAuthContext();
  const { data: profile } = useGetProfile();
  const signOut = useSignOut();
  const { canSimulate, isSimulating, roleMeta, resetRole } = useRBAC();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Always the real person; while previewing another role, the role badge changes and says so.
  const name = profile?.fullName ?? user?.email ?? '';

  return (
    <div className={cn('p-2 space-y-2', isCollapsed && 'flex flex-col items-center')}>
      {!isCollapsed && (
        <div className="flex items-center justify-between gap-2 px-1">
          {roleMeta && (
            <span className={cn('text-[11px] font-semibold px-2 py-0.5 rounded border', roleMeta.badgeColorClass)}>
              {isSimulating ? `Previewing: ${roleMeta.badgeLabel}` : roleMeta.badgeLabel}
            </span>
          )}
          {canSimulate && (
            <button
              type="button"
              onClick={isSimulating ? resetRole : () => setIsPreviewOpen(true)}
              className="text-[11px] font-medium text-muted-foreground hover:text-foreground flex items-center gap-1"
            >
              {isSimulating ? <RotateCcw className="w-3 h-3" /> : <UserCog className="w-3 h-3" />}
              {isSimulating ? 'Stop preview' : 'View as…'}
            </button>
          )}
        </div>
      )}

      <div className={cn('flex items-center gap-2.5', !isCollapsed && 'p-2 rounded-md bg-muted/50 border border-border', isCollapsed && 'flex-col')}>
        <div
          title={name}
          className={cn(
            'w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0 text-[11px] font-bold',
            isSimulating && 'ring-2 ring-amber-500',
          )}
        >
          {initialsOf(name)}
        </div>
        {!isCollapsed && (
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-foreground truncate">{name}</div>
            <div className="text-[11px] text-muted-foreground truncate">{user?.email}</div>
          </div>
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => signOut.mutate()}
          disabled={signOut.isPending}
          title="Sign out"
          aria-label="Sign out"
          className="h-7 w-7 p-0 shrink-0"
        >
          <LogOut className="w-3.5 h-3.5" />
        </Button>
      </div>

      {signOut.error && (
        <p role="alert" className="px-1 text-[11px] text-destructive">
          Could not sign out: {signOut.error.message}
        </p>
      )}

      {canSimulate && <RolePreviewDialog isOpen={isPreviewOpen} onClose={() => setIsPreviewOpen(false)} />}
    </div>
  );
}
