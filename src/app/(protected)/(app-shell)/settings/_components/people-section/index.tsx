'use client';

import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { FormError } from '@/components/form/form-error';
import { Button } from '@/components/ui/button';
import type { StaffMember } from '@/features/labs/labs.interface';
import { useUpdateMember } from '@/features/labs/update-member/use-update-member';
import { ROLE_METADATA } from '@/lib/access-control';
import { formatDate } from '@/lib/formatters';
import { PersonDrawer } from './_components/person-drawer';
import { RoleAbilities } from './_components/role-abilities';

interface PeopleSectionProps {
  members: StaffMember[];
  labName: string;
}

const initialsOf = (fullName: string) =>
  fullName
    .replace(/^Dr\.? /, '')
    .split(' ')
    .map((word) => word[0])
    .slice(0, 2)
    .join('');

/** Who can use the app. A removed person stays on the list: their name is on old reports, and they can come back. */
export function PeopleSection({ members, labName }: PeopleSectionProps) {
  const updateMember = useUpdateMember();
  /** 'NEW', or the id of the person to change. */
  const [opened, setOpened] = useState<string | null>(null);
  const isHere = ({ removedAt }: StaffMember) => !removedAt;
  const gone = members.filter((member) => !isHere(member));

  return (
    <div className="grid items-start gap-x-10 gap-y-8 lg:grid-cols-2">
      <div className="min-w-0 space-y-6">
        <ul className="divide-y divide-line">
          {members.filter(isHere).map(({ id, fullName, role }) => (
            <li key={id} className="flex items-center gap-3.5 py-3.5 first:pt-0">
              <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-full bg-chosen font-semibold text-chosen-foreground">
                {initialsOf(fullName)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold wrap-anywhere">{fullName}</span>
                <span className="block text-muted-foreground">{ROLE_METADATA[role].badgeLabel}</span>
              </span>
              {role !== 'OWNER' && (
                <Button type="button" variant="outline" onClick={() => setOpened(id)} aria-label={`Change ${fullName}`}>
                  Change
                </Button>
              )}
            </li>
          ))}
        </ul>
        <Button type="button" onClick={() => setOpened('NEW')}>
          <UserPlus className="size-4.5" />
          Add a person
        </Button>
        {gone.length > 0 && (
          <section>
            <h2 className="mb-1 text-sm font-semibold text-muted-foreground">Removed, cannot sign in</h2>
            <FormError title="This was not changed" error={updateMember.error} />
            <ul className="divide-y divide-line">
              {gone.map(({ id, fullName, removedAt }) => (
                <li key={id} className="flex items-center justify-between gap-4 py-3">
                  <span className="min-w-0">
                    <span className="block font-semibold wrap-anywhere">{fullName}</span>
                    <span className="block text-sm text-muted-foreground">Removed on {removedAt && formatDate(removedAt)}</span>
                  </span>
                  <Button
                    type="button"
                    variant="link"
                    disabled={updateMember.isPending}
                    onClick={() => updateMember.mutate({ memberId: id, hasAccess: true })}
                    aria-label={`Let ${fullName} back in`}
                    className="px-0"
                  >
                    Let back in
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <RoleAbilities />
      {opened && <PersonDrawer key={opened} person={members.find(({ id }) => id === opened)} labName={labName} onClose={() => setOpened(null)} />}
    </div>
  );
}
