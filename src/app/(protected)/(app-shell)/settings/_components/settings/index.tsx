'use client';

import type { ReactNode } from 'react';
import { ListRow, RecordBar, RecordHero, RecordSheet, SplitList, SplitPage } from '@/components/layout/split-page';
import { SplitPageSkeleton } from '@/components/layout/split-page/split-page-skeleton';
import { QueryErrorState } from '@/components/shared';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { useGetProfile } from '@/features/labs/get-profile/use-get-profile';
import { useListMembers } from '@/features/labs/list-members/use-list-members';
import { useOpenedRecord } from '@/hooks/use-opened-record';
import { useRBAC } from '@/hooks/use-rbac';
import { useAuthContext } from '@/providers/auth-provider';
import { AccountSection } from '../account-section';
import { LabDetailsForm } from '../lab-details-form';
import { MessagesSection } from '../messages-section';
import { PeopleSection } from '../people-section';
import { PlanSection } from '../plan-section';
import { ReportDesignForm } from '../report-design-form';
import { SignersSection } from '../signers-section';
import { signersOf } from '../signers-section/signers-section.formatter';
import { SECTIONS, type SectionId } from './settings.constants';

/** Everything the lab sets once. Each person sees only the parts that are theirs. */
export function Settings() {
  const { user } = useAuthContext();
  const { currentRole } = useRBAC();
  const isOwner = currentRole === 'OWNER';
  const { openedId, openRecord, closeRecord } = useOpenedRecord('tab');
  const labQuery = useGetLab();
  const profileQuery = useGetProfile();
  const membersQuery = useListMembers({ enabled: isOwner });
  const { data: lab } = labQuery;
  const { data: profile } = profileQuery;
  const { data: members } = membersQuery;

  if (!currentRole) return <SplitPageSkeleton isRecordOpen={openedId !== null} />;
  const sections = SECTIONS.filter(({ roles }) => roles.includes(currentRole));
  const current = sections.find(({ id }) => id === openedId) ?? sections[0];

  const loading = (query: Pick<typeof labQuery | typeof membersQuery | typeof profileQuery, 'error' | 'refetch' | 'isFetching'>) =>
    query.error ? (
      <QueryErrorState title="This could not be loaded" error={query.error} onRetry={query.refetch} isRetrying={query.isFetching} />
    ) : (
      <div role="status" aria-label="Loading" className="max-w-md space-y-5">
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} className="h-12" />
        ))}
      </div>
    );

  // The pathologist may not read the list of people, and needs only their own signature.
  const signers = isOwner ? members && signersOf(members) : profile && [profile];
  const content: Record<Exclude<SectionId, 'profile' | 'branding'>, () => ReactNode> = {
    signatures: () => (signers && user ? <SignersSection signers={signers} ownId={user.id} /> : loading(isOwner ? membersQuery : profileQuery)),
    team: () => (members ? <PeopleSection members={members} labName={lab?.name ?? 'your lab'} /> : loading(membersQuery)),
    messages: () => <MessagesSection />,
    billing: () => <PlanSection />,
    account: () => (profile ? <AccountSection profile={profile} email={user?.email ?? ''} /> : loading(profileQuery)),
  };

  return (
    <SplitPage
      isRecordOpen={openedId !== null}
      list={
        <SplitList label="Settings" phoneHead={<h1 className="text-[36px] leading-tight font-medium tracking-tight">Settings</h1>}>
          <div className="pt-2">
            {sections.map(({ id, title, subtitle, icon: Icon }) => (
              <ListRow key={id} isCurrent={id === current.id} onOpen={() => openRecord(id)} className="flex items-center gap-3.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-[13px] bg-chosen text-primary">
                  <Icon className="size-5.5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-base font-semibold">{title}</span>
                  <span className="block text-sm text-muted-foreground">{subtitle}</span>
                </span>
              </ListRow>
            ))}
          </div>
        </SplitList>
      }
      record={
        <>
          <RecordBar title={current.title} subtitle={current.subtitle} backLabel="Back to all settings" onBack={closeRecord} />
          <div className="hidden sm:block">
            <RecordHero>
              <h1 className="text-[40px] leading-[1.05] font-medium tracking-[-0.03em]">{current.title}</h1>
            </RecordHero>
          </div>
          <RecordSheet aria-label={current.title} className="max-sm:mt-0 max-sm:rounded-none">
            {/* Both forms stay on the page, so looking at another part does not lose what was typed. */}
            {isOwner && lab && (
              <>
                <div hidden={current.id !== 'profile'}>
                  <LabDetailsForm lab={lab} />
                </div>
                <div hidden={current.id !== 'branding'}>
                  <ReportDesignForm lab={lab} />
                </div>
              </>
            )}
            {current.id === 'profile' || current.id === 'branding' ? !lab && loading(labQuery) : content[current.id]()}
          </RecordSheet>
        </>
      }
    />
  );
}
