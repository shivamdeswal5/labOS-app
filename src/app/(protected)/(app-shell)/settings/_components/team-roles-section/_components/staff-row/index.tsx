import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { StaffMember } from '@/features/labs/labs.interface';
import { ROLE_METADATA } from '@/lib/access-control';
import { cn } from '@/lib/utils';
import { TEAM_COLUMN_COUNT } from '../../team-roles-section.constants';
import { InviteLinkPanel } from '../invite-link-panel';

interface StaffRowProps {
  staff: StaffMember;
  labName: string;
  /** A link is being created for someone on the team, so no other can be started. */
  isBusy: boolean;
  isCreatingLink: boolean;
  linkError: Error | null;
  /** The link just created for this person. It is shown once. */
  inviteLink: string | null;
  onCreateLink: (staff: StaffMember) => void;
}

const initialsOf = (fullName: string) =>
  fullName
    .split(' ')
    .map((word) => word[0])
    .slice(0, 2)
    .join('');

export function StaffRow({ staff, labName, isBusy, isCreatingLink, linkError, inviteLink, onCreateLink }: StaffRowProps) {
  const role = ROLE_METADATA[staff.role];

  return (
    <>
      <tr className="hover:bg-muted/30 transition-colors">
        <td className="py-3 px-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-secondary text-foreground font-semibold font-mono text-xs flex items-center justify-center border border-border shrink-0">
              {initialsOf(staff.fullName)}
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
              onClick={() => onCreateLink(staff)}
              disabled={isBusy}
              title="Creates a new one-time sign-in link, for an expired invite or a forgotten password"
              variant="ghost"
              size="sm"
              className="gap-1"
            >
              {isCreatingLink && (
                <Loader2 className="w-3 h-3 animate-spin" />
              )}
              New invite link
            </Button>
          )}
        </td>
      </tr>
      {linkError && (
        <tr>
          <td colSpan={TEAM_COLUMN_COUNT} className="px-4 pb-3 text-xs text-destructive">
            No link was created: {linkError.message}
          </td>
        </tr>
      )}
      {inviteLink && (
        <tr>
          <td colSpan={TEAM_COLUMN_COUNT} className="px-4 pb-4">
            <InviteLinkPanel
              memberName={staff.fullName}
              labName={labName}
              inviteLink={inviteLink}
            />
          </td>
        </tr>
      )}
    </>
  );
}
