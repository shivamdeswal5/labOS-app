'use client';

import { Fragment, useState } from 'react';
import { UserPlus, Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROLE_METADATA } from '@/lib/access-control';
import { exportToCsv } from '@/lib/csv-exporter';
import { todayInIndia } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { InviteStaffModal } from './_components/invite-staff-modal';
import { InviteLinkPanel } from './_components/invite-link-panel';
import { useCreateInviteLink } from '@/features/labs/create-invite-link/use-create-invite-link';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { useListMembers } from '@/features/labs/list-members/use-list-members';
import { QueryErrorState } from '@/components/shared/query-error-state';
import type { StaffMember } from '@/features/labs/labs.interface';

const COLUMN_COUNT = 4;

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
                <td colSpan={COLUMN_COUNT} className="px-4 py-6 text-center text-xs text-muted-foreground">
                  Loading the team…
                </td>
              </tr>
            )}
            {staffMembers.map((staff) => {
              const role = ROLE_METADATA[staff.role];
              const initials = staff.fullName
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('');

              return (
                <Fragment key={staff.id}>
                <tr className="hover:bg-muted/30 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-md bg-secondary text-foreground font-semibold font-mono text-xs flex items-center justify-center border border-border shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-foreground truncate">
                          {staff.fullName}
                        </div>
                        {staff.qualification && (
                          <div className="text-xs text-muted-foreground truncate">{staff.qualification}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={cn('inline-flex items-center px-2 py-0.5 rounded border text-xs font-semibold', role.badgeColorClass)}>
                      {role.badgeLabel}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-muted-foreground">
                    {staff.councilRegistrationNumber ?? '—'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {staff.role !== 'OWNER' && (
                      <Button
                        type="button"
                        onClick={() => handleCreateInviteLink(staff)}
                        disabled={createInviteLink.isPending}
                        title="Creates a new one-time sign-in link, for an expired invite or a forgotten password"
                        variant="ghost"
                        size="sm"
                        className="gap-1"
                      >
                        {createInviteLink.isPending && createInviteLink.variables === staff.id && (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        )}
                        New invite link
                      </Button>
                    )}
                  </td>
                </tr>
                {createInviteLink.error && createInviteLink.variables === staff.id && (
                  <tr>
                    <td colSpan={COLUMN_COUNT} className="px-4 pb-3 text-xs text-destructive">
                      No link was created: {createInviteLink.error.message}
                    </td>
                  </tr>
                )}
                {newLinkFor?.member.id === staff.id && (
                  <tr>
                    <td colSpan={COLUMN_COUNT} className="px-4 pb-4">
                      <InviteLinkPanel
                        memberName={staff.fullName}
                        labName={labProfile?.name ?? 'your lab'}
                        inviteLink={newLinkFor.inviteLink}
                      />
                    </td>
                  </tr>
                )}
                </Fragment>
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
