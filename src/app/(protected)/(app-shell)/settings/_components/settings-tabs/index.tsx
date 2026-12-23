'use client';

import { Loader2 } from 'lucide-react';
import { QueryErrorState } from '@/components/shared';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { useURLState } from '@/hooks/use-url-state';
import { LabDetailsForm } from '../lab-details-form';
import { PathologistSignaturesSection } from '../pathologist-signatures-section';
import { PlanSection } from '../plan-section';
import { ReportDesignForm } from '../report-design-form';
import { TeamRolesSection } from '../team-roles-section';

const TABS = [
  { value: 'profile', label: 'Lab details' },
  { value: 'branding', label: 'Report design' },
  { value: 'signatures', label: 'Signatures' },
  { value: 'team', label: 'Team' },
  { value: 'billing', label: 'Plan and payments' },
] as const;

export function SettingsTabs() {
  const { getParam, setParams } = useURLState();
  const { data: lab, error, refetch, isFetching } = useGetLab();
  const activeTab = TABS.find(({ value }) => value === getParam('tab'))?.value ?? 'profile';

  return (
    <>
      <SegmentedTabs label="Settings" tabs={TABS} value={activeTab} onChange={(tab) => setParams({ tab })} />

      {activeTab === 'signatures' && <PathologistSignaturesSection />}
      {activeTab === 'team' && <TeamRolesSection />}
      {activeTab === 'billing' && <PlanSection />}

      {/* Both forms stay mounted, so looking at another tab does not lose what was typed. */}
      {lab ? (
        <>
          <div hidden={activeTab !== 'profile'}>
            <LabDetailsForm lab={lab} />
          </div>
          <div hidden={activeTab !== 'branding'}>
            <ReportDesignForm lab={lab} />
          </div>
        </>
      ) : (
        (activeTab === 'profile' || activeTab === 'branding') &&
        (error ? (
          <QueryErrorState title="Your lab's details could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />
        ) : (
          <p className="flex items-center gap-2 p-8 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading…
          </p>
        ))
      )}
    </>
  );
}
