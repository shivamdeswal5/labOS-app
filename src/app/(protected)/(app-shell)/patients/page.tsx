'use client';

import { Suspense } from 'react';
import { SplitPageSkeleton } from '@/components/layout/split-page/split-page-skeleton';
import { RoleGate } from '@/components/shared/role-gate';
import { ROUTE_PERMISSIONS } from '@/lib/access-control';
import { Patients } from './_components/patients';

export default function PatientsPage() {
  return (
    <RoleGate allowedRoles={ROUTE_PERMISSIONS['/patients']} showDeniedView>
      <Suspense fallback={<SplitPageSkeleton />}>
        <Patients />
      </Suspense>
    </RoleGate>
  );
}
