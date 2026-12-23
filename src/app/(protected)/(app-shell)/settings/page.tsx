'use client';

import { Suspense } from 'react';
import { Settings } from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/shared';
import { RoleGate } from '@/components/shared/role-gate';
import { ROUTE_PERMISSIONS } from '@/lib/access-control';
import { SettingsTabs } from './_components/settings-tabs';

export default function SettingsPage() {
  return (
    <PageContainer variant="full-bleed">
      <RoleGate allowedRoles={ROUTE_PERMISSIONS['/settings']} showDeniedView>
        <div className="flex flex-col gap-5 pb-16">
          <PageHeader
            title="Settings"
            subtitle="Your lab, reports, staff and plan"
            icon={<Settings className="w-4 h-4" />}
            breadcrumbs={[{ label: 'Settings' }]}
          />
          <Suspense>
            <SettingsTabs />
          </Suspense>
        </div>
      </RoleGate>
    </PageContainer>
  );
}
