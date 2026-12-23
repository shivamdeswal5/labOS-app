'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { FormError } from '@/components/form/form-error';
import { RadioCardField } from '@/components/form/radio-card-field';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import type { InvitableRole } from '@/features/labs/add-member/add-member.interface';
import { useAddMember } from '@/features/labs/add-member/use-add-member';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { InviteLinkPanel } from '../invite-link-panel';
import { inviteStaffSchema, type InviteStaffSchema } from './invite-staff-modal.schema';

const ROLE_OPTIONS: { value: InvitableRole; label: string; description: string }[] = [
  { value: 'PATHOLOGIST', label: 'Pathologist', description: 'Enters results and signs reports (needs a registration number)' },
  { value: 'TECHNICIAN', label: 'Technician', description: 'Registers patients, enters results, billing and home collections' },
  { value: 'PHLEBOTOMIST', label: 'Phlebotomist', description: 'Home sample collection only' },
];

interface InviteStaffModalProps {
  onClose: () => void;
}

/** Adds a staff member: creates their account, then shows the one-time link the owner sends them. */
export function InviteStaffModal({ onClose }: InviteStaffModalProps) {
  'use no memo';
  const { data: lab } = useGetLab();
  const addMember = useAddMember();
  const { control, handleSubmit } = useForm<InviteStaffSchema>({
    resolver: zodResolver(inviteStaffSchema),
    defaultValues: { fullName: '', email: '', role: 'TECHNICIAN', qualification: '', councilRegistrationNumber: '' },
  });
  const role = useWatch({ control, name: 'role' });

  const submit = handleSubmit(({ qualification, councilRegistrationNumber, ...member }) =>
    addMember.mutate({
      ...member,
      qualification: qualification?.trim() || undefined,
      councilRegistrationNumber: councilRegistrationNumber?.trim() || undefined,
    }),
  );

  if (addMember.data) {
    return (
      <Modal isOpen onClose={onClose} size="lg" title="Send the invite link">
        <div className="space-y-4">
          <InviteLinkPanel
            memberName={addMember.data.member.fullName}
            labName={lab?.name ?? 'your lab'}
            inviteLink={addMember.data.inviteLink}
          />
          <div className="flex justify-end">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen onClose={onClose} size="lg" title="Add a person">
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormError title="The person was not added" error={addMember.error} />
        <TextField name="fullName" control={control} label="Full name" required />
        <TextField name="email" control={control} label="Email (they sign in with it)" type="email" required />
        <RadioCardField name="role" control={control} label="Role" options={ROLE_OPTIONS} />
        {role === 'PATHOLOGIST' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField name="qualification" control={control} label="Qualification" placeholder="e.g. MD (Pathology)" required />
            <TextField
              name="councilRegistrationNumber"
              control={control}
              label="Council registration no."
              placeholder="e.g. DMC/R/12345"
              inputClassName="font-mono"
              required
            />
          </div>
        )}
        <div className="flex justify-end gap-2 pt-3 border-t border-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={addMember.isPending}>
            {addMember.isPending ? 'Adding…' : 'Add and create invite link'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
