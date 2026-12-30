'use client';

import { useState } from 'react';
import { FormError } from '@/components/form/form-error';
import { LoadErrors } from '@/components/shared/load-errors';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import { useAssignPhlebotomist } from '@/features/collections/assign-phlebotomist/use-assign-phlebotomist';
import type { CollectionRequest } from '@/features/collections/collections.interface';
import { formatVisitTime } from '@/lib/visit-time';
import { useCollectors } from '../../../../use-collectors';

/** Who goes, or who goes instead. */
export function ChoosePersonDrawer({ visit, onClose }: { visit: CollectionRequest; onClose: () => void }) {
  const { collectors, error } = useCollectors();
  const assign = useAssignPhlebotomist();
  const [chosenId, setChosenId] = useState(visit.assignedPhlebotomistId ?? '');
  const chosen = collectors.find(({ id }) => id === chosenId);
  const isSamePerson = chosenId === visit.assignedPhlebotomistId;

  const save = () =>
    chosen &&
    assign.mutate({ id: visit.id, dto: { phlebotomistId: chosen.id, phlebotomistName: chosen.fullName } }, { onSuccess: onClose });

  return (
    <Drawer isOpen onClose={onClose} title="Who goes?" description={`${visit.patientName}, ${formatVisitTime(visit.timeSlot)}`}>
      <LoadErrors errors={[error]} />
      <div role="radiogroup" aria-label="Who goes?" className="space-y-2.5 pt-1">
        {collectors.map(({ id, fullName }) => (
          <label key={id} className="flex min-h-15 cursor-pointer items-center gap-3 rounded-lg border border-border px-3.5 font-medium has-checked:border-primary has-checked:bg-chosen">
            <input type="radio" name="person" checked={id === chosenId} onChange={() => setChosenId(id)} className="size-5.5 accent-primary" />
            {fullName}
          </label>
        ))}
      </div>
      <DrawerFoot>
        <FormError title="This was not saved" error={assign.error} />
        <Button type="button" onClick={isSamePerson ? onClose : save} disabled={!chosen || assign.isPending} className="w-full">
          {assign.isPending ? 'Saving…' : 'Save'}
        </Button>
      </DrawerFoot>
    </Drawer>
  );
}
