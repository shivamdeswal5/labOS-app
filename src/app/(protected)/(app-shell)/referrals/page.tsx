'use client';

import { Suspense } from 'react';
import { Stethoscope, Truck } from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/shared';
import { RoleGate } from '@/components/shared/role-gate';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { useRBAC } from '@/hooks/use-rbac';
import { useURLState } from '@/hooks/use-url-state';
import { ROUTE_PERMISSIONS } from '@/lib/access-control';
import { DoctorsTab } from './_components/doctors-tab';
import { SendOutsTab } from './_components/send-outs-tab';

const TABS = [
  { value: 'doctors', label: 'Referring doctors', icon: Stethoscope },
  { value: 'send-outs', label: 'Tests sent to other labs', icon: Truck },
] as const;

function Referrals() {
  const { can } = useRBAC();
  const { getParam, setParams } = useURLState();
  // Doctors and what they are owed are for the owner only.
  const canViewDoctors = can('REFERRALS:COMMISSIONS_VIEW');
  const activeTab = canViewDoctors && getParam('tab') !== 'send-outs' ? 'doctors' : 'send-outs';

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Referrals"
        subtitle={canViewDoctors ? 'Doctors who refer patients, and tests you send to other labs' : 'Tests you send to other labs'}
        icon={<Stethoscope className="w-4 h-4" />}
        breadcrumbs={[{ label: 'Referrals' }]}
      />
      {canViewDoctors && (
        <SegmentedTabs
          label="Referral sections"
          tabs={TABS}
          value={activeTab}
          onChange={(tab) =>
            setParams({ tab: tab === 'doctors' ? null : tab, search: null, status: null, balance: null, doctor: null, page: null })
          }
        />
      )}
      {activeTab === 'doctors' ? <DoctorsTab /> : <SendOutsTab />}
    </div>
  );
}

export default function ReferralsPage() {
  return (
    <PageContainer variant="full-bleed">
      <RoleGate allowedRoles={ROUTE_PERMISSIONS['/referrals']} showDeniedView>
        <Suspense>
          <Referrals />
        </Suspense>
      </RoleGate>
    </PageContainer>
  );
}
