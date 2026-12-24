'use client';

import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { RoleGate } from '@/components/shared/role-gate';
import { useRBAC } from '@/hooks/use-rbac';
import { homeRouteFor, ROUTE_PERMISSIONS } from '@/lib/access-control';
import { Today } from './_components/today';
import { TodaySkeleton } from './_components/today/_components/today-skeleton';

export default function TodayPage() {
  const { currentRole, isRolePending } = useRBAC();
  // Everyone lands here after signing in; a role that does not work on reports goes to its own first page.
  if (currentRole && homeRouteFor(currentRole) !== '/') redirect(homeRouteFor(currentRole));
  if (isRolePending) return <TodaySkeleton />;

  return (
    <RoleGate allowedRoles={ROUTE_PERMISSIONS['/']} showDeniedView>
      <Suspense fallback={<TodaySkeleton />}>
        <Today />
      </Suspense>
    </RoleGate>
  );
}
