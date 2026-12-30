'use client';

import { Suspense } from 'react';
import { RoleGate } from '@/components/shared/role-gate';
import { ROUTE_PERMISSIONS } from '@/lib/access-control';
import { Billing } from './_components/billing';
import { BillingSkeleton } from './_components/billing/billing-skeleton';

export default function BillingPage() {
  return (
    <RoleGate allowedRoles={ROUTE_PERMISSIONS['/billing']} showDeniedView>
      <Suspense fallback={<BillingSkeleton />}>
        <Billing />
      </Suspense>
    </RoleGate>
  );
}
