'use client';

import { Suspense } from 'react';
import { SplitPageSkeleton } from '@/components/layout/split-page/split-page-skeleton';
import { RoleGate } from '@/components/shared/role-gate';
import { ROUTE_PERMISSIONS } from '@/lib/access-control';
import { HomeVisits } from './_components/home-visits';

export default function CollectionsPage() {
  return (
    <RoleGate allowedRoles={ROUTE_PERMISSIONS['/collections']} showDeniedView>
      <Suspense fallback={<SplitPageSkeleton />}>
        <HomeVisits />
      </Suspense>
    </RoleGate>
  );
}
