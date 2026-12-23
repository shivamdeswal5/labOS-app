'use client';

import { QueryErrorState } from '@/components/shared/query-error-state';
import { useGetProfile } from '@/features/labs/get-profile/use-get-profile';
import { useListMembers } from '@/features/labs/list-members/use-list-members';
import { SignatoryCard } from './_components/signatory-card';

/** The people whose role lets them sign reports. The backend also requires a council registration number. */
export function PathologistSignaturesSection() {
  const { data: staffMembers = [], isPending, isError, error, refetch, isFetching } = useListMembers();
  const { data: currentProfile } = useGetProfile();
  const signatories = staffMembers.filter((member) => member.role === 'OWNER' || member.role === 'PATHOLOGIST');

  if (isError) {
    return (
      <QueryErrorState
        title="Could not load the signatories"
        error={error}
        onRetry={() => refetch()}
        isRetrying={isFetching}
      />
    );
  }

  return (
    <div className="bg-card rounded-xl p-6 border border-border shadow-sm space-y-6">
      <div className="pb-4 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground tracking-tight">Signatures and registration numbers</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Only a pathologist, or the owner, with a medical council registration number can finalize or amend reports.
        </p>
      </div>

      {isPending ? (
        <p className="text-xs text-muted-foreground">Loading signatories…</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {signatories.map((signatory) => (
            <SignatoryCard
              key={signatory.id}
              signatory={signatory}
              isCurrentUser={signatory.id === currentProfile?.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
