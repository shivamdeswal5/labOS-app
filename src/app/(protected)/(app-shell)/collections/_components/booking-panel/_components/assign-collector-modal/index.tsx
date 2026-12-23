'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormError } from '@/components/form/form-error';
import { SelectField } from '@/components/form/select-field';
import { LoadErrors } from '@/components/shared/load-errors';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useAssignPhlebotomist } from '@/features/collections/assign-phlebotomist/use-assign-phlebotomist';
import type { CollectionRequest } from '@/features/collections/collections.interface';
import { useCollectors } from '../../../../use-collectors';

interface AssignCollectorModalProps {
  collection: CollectionRequest;
  onClose: () => void;
}

const assignSchema = z.object({ collectorId: z.string().min(1, 'Choose who goes') });

export function AssignCollectorModal({ collection, onClose }: AssignCollectorModalProps) {
  const { collectors, error: collectorsError } = useCollectors();
  const assign = useAssignPhlebotomist();
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(assignSchema),
    defaultValues: { collectorId: collection.assignedPhlebotomistId ?? '' },
  });

  const assignCollector = handleSubmit(({ collectorId }) => {
    const collector = collectors.find((member) => member.id === collectorId);
    if (!collector) return;
    assign.mutate(
      { id: collection.id, dto: { phlebotomistId: collector.id, phlebotomistName: collector.fullName } },
      { onSuccess: onClose },
    );
  });

  return (
    <Modal isOpen onClose={onClose} title="Who goes?" description={`${collection.patientName}, ${collection.timeSlot}`}>
      <form onSubmit={assignCollector} noValidate className="space-y-4">
        <LoadErrors errors={[collectorsError]} />
        <SelectField
          control={control}
          name="collectorId"
          label="Team member"
          required
          placeholder="Choose…"
          options={collectors.map((member) => ({ value: member.id, label: member.fullName }))}
          hint="Add phlebotomists under Settings, Team."
        />
        <FormError title="The booking was not assigned" error={assign.error} />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button type="submit" disabled={assign.isPending}>
            {assign.isPending ? 'Saving…' : 'Assign'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
