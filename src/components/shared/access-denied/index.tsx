'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Home, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRBAC } from '@/hooks/use-rbac';
import { homeRouteFor, ROLE_METADATA, type AppRole } from '@/lib/access-control';

interface AccessDeniedViewProps {
  requiredRoles?: AppRole[];
}

export function AccessDeniedView({ requiredRoles = ['OWNER'] }: AccessDeniedViewProps) {
  const router = useRouter();
  const { currentRole, roleMeta } = useRBAC();

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-card border border-border rounded-xl p-6 sm:p-8 text-center shadow-sm space-y-5">
        <ShieldAlert className="w-10 h-10 mx-auto text-amber-600 dark:text-amber-400" />
        <div className="space-y-1.5">
          <h2 className="text-lg font-bold text-foreground">You cannot open this page</h2>
          <p className="text-sm text-muted-foreground">
            {roleMeta ? `You are signed in as ${roleMeta.displayName.toLowerCase()}. ` : 'Your role could not be confirmed. '}
            This page is for: {requiredRoles.map((role) => ROLE_METADATA[role].badgeLabel.toLowerCase()).join(', ')}.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <Button type="button" variant="outline" size="sm" onClick={() => router.back()} className="w-full sm:w-auto text-xs gap-1.5">
            <ArrowLeft className="w-3.5 h-3.5" />
            Go back
          </Button>
          <Button asChild size="sm" className="w-full sm:w-auto text-xs gap-1.5">
            <Link href={homeRouteFor(currentRole)}>
              <Home className="w-3.5 h-3.5" />
              Go to my first page
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
