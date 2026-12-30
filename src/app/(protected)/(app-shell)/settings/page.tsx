'use client';

import { Suspense } from 'react';
import { SplitPageSkeleton } from '@/components/layout/split-page/split-page-skeleton';
import { RoleGate } from '@/components/shared/role-gate';
import { ROUTE_PERMISSIONS } from '@/lib/access-control';
import { Settings } from './_components/settings';

export default function SettingsPage() {
  return (
    <RoleGate allowedRoles={ROUTE_PERMISSIONS['/settings']} showDeniedView>
      <Suspense fallback={<SplitPageSkeleton />}>
        <Settings />
      </Suspense>
    </RoleGate>
  );
}
