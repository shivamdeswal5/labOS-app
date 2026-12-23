'use client';

import { useState } from 'react';
import { Download, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROLE_METADATA } from '@/lib/access-control';
import { exportToCsv } from '@/lib/csv-exporter';
import { todayInIndia } from '@/lib/formatters';
import { InviteStaffModal } from './_components/invite-staff-modal';
import { StaffRow } from './_components/staff-row';
import { TEAM_COLUMN_COUNT } from './team-roles-section.constants';
import { useCreateInviteLink } from '@/features/labs/create-invite-link/use-create-invite-link';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { useListMembers } from '@/features/labs/list-members/use-list-members';
import { QueryErrorState } from '@/components/shared/query-error-state';
import type { StaffMember } from '@/features/labs/labs.interface';

export function TeamRolesSection() {
  const { data: staffMembers = [], isPending, isError, error, refetch, isFetching } = useListMembers();
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const { data: labProfile } = useGetLab();
  const createInviteLink = useCreateInviteLink();
  const [newLinkFor, setNewLinkFor] = useState<{ member: StaffMember; inviteLink: string } | null>(null);

  const handleCreateInviteLink = (member: StaffMember) => {
    setNewLinkFor(null);
    createInviteLink.mutate(member.id, {
      onSuccess: ({ inviteLink }) => setNewLinkFor({ member, inviteLink }),
    });
  };

  const handleExportCsv = () => {
    exportToCsv({
      filename: `labos_team_${todayInIndia()}`,
      headers: ['Full name', 'Role', 'Qualification', 'Council registration'],
      rows: staffMembers.map((member) => [
        member.fullName,
        ROLE_METADATA[member.role].badgeLabel,
        member.qualification,
        member.councilRegistrationNumber,
      ]),
    });
  };

  if (isError) {
    return (
      <QueryErrorState title="Could not load the team" error={error} onRetry={() => refetch()} isRetrying={isFetching} />
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden space-y-0">
      <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border bg-card">
        <div>
          <h2 className="text-lg font-semibold text-foreground tracking-tight">
            Team and roles
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            The role decides what each person can open and do. Only pathologists and the owner can sign reports.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => setIsInviteModalOpen(true)}
          size="sm"
          className="gap-1.5 self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          Add a person
        </Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-muted/40 text-muted-foreground text-xs border-b border-border">
              <th className="py-2.5 px-4 font-semibold">Name</th>
              <th className="py-2.5 px-4 font-semibold">Role</th>
              <th className="py-2.5 px-4 font-semibold">Council registration</th>
              <th className="py-2.5 px-4 text-right font-semibold">Access</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-sm">
            {isPending && (
              <tr>
                <td colSpan={TEAM_COLUMN_COUNT} className="px-4 py-6 text-center text-xs text-muted-foreground">
                  Loading the team…
                </td>
              </tr>
            )}
            {staffMembers.map((staff) => {
              const isLinkTarget = createInviteLink.variables === staff.id;
              return (
                <StaffRow
                  key={staff.id}
                  staff={staff}
                  labName={labProfile?.name ?? 'your lab'}
                  isBusy={createInviteLink.isPending}
                  isCreatingLink={createInviteLink.isPending && isLinkTarget}
                  linkError={isLinkTarget ? createInviteLink.error : null}
                  inviteLink={newLinkFor?.member.id === staff.id ? newLinkFor.inviteLink : null}
                  onCreateLink={handleCreateInviteLink}
                />
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="bg-muted/30 px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-border text-muted-foreground">
        <span className="font-mono text-xs">
          {staffMembers.length} {staffMembers.length === 1 ? 'person' : 'people'}
        </span>
        <Button
          type="button"
          onClick={handleExportCsv}
          variant="ghost"
          size="sm"
          disabled={staffMembers.length === 0}
          className="gap-1.5"
        >
          <Download className="w-3.5 h-3.5" />
          Export the list (CSV)
        </Button>
      </div>

      {isInviteModalOpen && <InviteStaffModal onClose={() => setIsInviteModalOpen(false)} />}
    </div>
  );
}
