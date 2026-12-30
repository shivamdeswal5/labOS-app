'use client';

import { Suspense } from 'react';
import { SplitPageSkeleton } from '@/components/layout/split-page/split-page-skeleton';
import { RoleGate } from '@/components/shared/role-gate';
import { ROUTE_PERMISSIONS } from '@/lib/access-control';
import { Tests } from './_components/tests';

export default function TestsPage() {
  return (
    <RoleGate allowedRoles={ROUTE_PERMISSIONS['/panels']} showDeniedView>
      <Suspense fallback={<SplitPageSkeleton />}>
        <Tests />
      </Suspense>
    </RoleGate>
  );
}
