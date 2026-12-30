'use client';

import { Suspense } from 'react';
import { SplitPageSkeleton } from '@/components/layout/split-page/split-page-skeleton';
import { RoleGate } from '@/components/shared/role-gate';
import { ROUTE_PERMISSIONS } from '@/lib/access-control';
import { Doctors } from './_components/doctors';

export default function DoctorsPage() {
  return (
    <RoleGate allowedRoles={ROUTE_PERMISSIONS['/referrals']} showDeniedView>
      <Suspense fallback={<SplitPageSkeleton />}>
        <Doctors />
      </Suspense>
    </RoleGate>
  );
}
