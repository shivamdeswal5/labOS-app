'use client';

import { useState } from 'react';
import { FormError } from '@/components/form/form-error';
import { Button } from '@/components/ui/button';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import { useCancelCollection } from '@/features/collections/cancel-collection/use-cancel-collection';
import type { CollectionRequest } from '@/features/collections/collections.interface';

const REASONS = ['Nobody at home', 'The patient changed their mind', 'Could not take blood', 'Booked by mistake'].map((reason) => ({
  value: reason,
  label: reason,
}));

export function CancelVisitDrawer({ visit, onClose }: { visit: CollectionRequest; onClose: () => void }) {
  const cancelVisit = useCancelCollection();
  const [reason, setReason] = useState('');

  return (
    <Drawer isOpen onClose={onClose} title="Why was it stopped?" description={visit.patientName}>
      <ChoiceGroup label="Reason" options={REASONS} value={reason} onChange={setReason} className="pt-1" />
      <DrawerFoot>
        <FormError title="The visit was not cancelled" error={cancelVisit.error} />
        <div className="flex gap-2.5">
          <Button type="button" variant="outline" onClick={onClose}>
            Go back
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={!reason || cancelVisit.isPending}
            onClick={() => cancelVisit.mutate({ id: visit.id, dto: { cancellationReason: reason } }, { onSuccess: onClose })}
            className="flex-1"
          >
            {cancelVisit.isPending ? 'Saving…' : 'Cancel the visit'}
          </Button>
        </div>
      </DrawerFoot>
    </Drawer>
  );
}
