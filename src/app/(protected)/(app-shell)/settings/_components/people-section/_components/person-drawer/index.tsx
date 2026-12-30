'use client';
'use no memo';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { FormError } from '@/components/form/form-error';
import { RadioCardField } from '@/components/form/radio-card-field';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import type { InvitableRole } from '@/features/labs/add-member/add-member.interface';
import { useAddMember } from '@/features/labs/add-member/use-add-member';
import { useCreateInviteLink } from '@/features/labs/create-invite-link/use-create-invite-link';
import type { StaffMember } from '@/features/labs/labs.interface';
import { useUpdateMember } from '@/features/labs/update-member/use-update-member';
import { ROLE_METADATA } from '@/lib/access-control';
import { InviteLinkPanel } from '../invite-link-panel';
import { personSchema, type PersonValues } from './person-drawer.schema';

const ROLE_OPTIONS = (['TECHNICIAN', 'PATHOLOGIST', 'PHLEBOTOMIST'] as const).map((value) => ({
  value,
  label: ROLE_METADATA[value].badgeLabel,
  description: ROLE_METADATA[value].description,
}));

interface PersonDrawerProps {
  /** Left out for a new person. */
  person?: StaffMember;
  labName: string;
  onClose: () => void;
}

/** Adds or changes a person. A new person, or one who forgot the password, gets a link that works once. */
export function PersonDrawer({ person, labName, onClose }: PersonDrawerProps) {
  const addMember = useAddMember();
  const updateMember = useUpdateMember();
  const createInviteLink = useCreateInviteLink();
  const { control, handleSubmit } = useForm<PersonValues>({
    resolver: zodResolver(personSchema(!person)),
    defaultValues: {
      fullName: person?.fullName ?? '',
      email: '',
      // The owner cannot be opened here.
      role: (person?.role as InvitableRole | undefined) ?? 'TECHNICIAN',
      qualification: person?.qualification ?? '',
      councilRegistrationNumber: person?.councilRegistrationNumber ?? '',
    },
  });
  const role = useWatch({ control, name: 'role' });
  const isPending = addMember.isPending || updateMember.isPending || createInviteLink.isPending;

  const inviteLink = addMember.data?.inviteLink ?? createInviteLink.data?.inviteLink;
  if (inviteLink) {
    return (
      <Drawer isOpen onClose={onClose} title="Send the link">
        <InviteLinkPanel memberName={person?.fullName ?? addMember.data?.member.fullName ?? ''} labName={labName} inviteLink={inviteLink} />
      </Drawer>
    );
  }

  const save = handleSubmit(({ email, qualification, councilRegistrationNumber, ...values }) => {
    if (person) {
      const registration = { qualification: qualification || null, councilRegistrationNumber: councilRegistrationNumber || null };
      updateMember.mutate({ memberId: person.id, ...values, ...registration }, { onSuccess: onClose });
    } else {
      addMember.mutate({ ...values, email, qualification: qualification || undefined, councilRegistrationNumber: councilRegistrationNumber || undefined });
    }
  });

  return (
    <Drawer isOpen onClose={onClose} title={person ? `Change ${person.fullName}` : 'Add a person'} isFullOnPhone>
      <form onSubmit={save} noValidate className="space-y-5 pt-1">
        <TextField control={control} name="fullName" label="Full name" autoComplete="off" />
        {!person && <TextField control={control} name="email" label="Email they sign in with" type="email" autoComplete="off" />}
        <RadioCardField control={control} name="role" label="What they do" options={ROLE_OPTIONS} />
        {role === 'PATHOLOGIST' && (
          <>
            <TextField control={control} name="qualification" label="Qualification" placeholder="MD (Pathology)" autoComplete="off" />
            <TextField control={control} name="councilRegistrationNumber" label="Medical council registration number" placeholder="DMC/R/12345" autoComplete="off" />
          </>
        )}
        {person && (
          <div className="space-y-1">
            <Button type="button" variant="link" disabled={isPending} onClick={() => createInviteLink.mutate(person.id)} className="px-0">
              Make a new sign-in link
            </Button>
            <p className="text-sm text-muted-foreground">For a forgotten password, or when the first link has expired.</p>
            <Button
              type="button"
              variant="link"
              disabled={isPending}
              onClick={() => updateMember.mutate({ memberId: person.id, hasAccess: false }, { onSuccess: onClose })}
              className="px-0 text-destructive"
            >
              Remove from the lab
            </Button>
            <p className="text-sm text-muted-foreground">They cannot sign in from that moment. Their name stays on old reports, and you can let them back in.</p>
          </div>
        )}
        <DrawerFoot>
          <FormError title="This was not saved" error={addMember.error ?? updateMember.error ?? createInviteLink.error} />
          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? 'Saving…' : person ? 'Save' : 'Make the link'}
          </Button>
        </DrawerFoot>
      </form>
    </Drawer>
  );
}
