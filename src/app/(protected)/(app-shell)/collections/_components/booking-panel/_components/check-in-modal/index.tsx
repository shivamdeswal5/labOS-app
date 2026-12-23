'use client';

import { useState } from 'react';
import { FormError } from '@/components/form/form-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Modal } from '@/components/ui/modal';
import type { CollectionRequest } from '@/features/collections/collections.interface';
import { useUpdateCollectionStatus } from '@/features/collections/update-collection-status/use-update-collection-status';
import { TUBE_LABELS } from '../../../../collections.constants';

interface CheckInModalProps {
  collection: CollectionRequest;
  onClose: () => void;
}

/**
 * The samples reach the lab. Ticking tubes off is a check for the person at the desk: the backend cannot store which
 * tube was missing, so the dialog says that instead of taking notes that would be lost.
 */
export function CheckInModal({ collection, onClose }: CheckInModalProps) {
  const updateStatus = useUpdateCollectionStatus();
  const [receivedIds, setReceivedIds] = useState<string[]>([]);
  const missingCount = collection.samples.length - receivedIds.length;

  const toggleTube = (id: string) =>
    setReceivedIds((ids) => (ids.includes(id) ? ids.filter((receivedId) => receivedId !== id) : [...ids, id]));

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Check in at the lab"
      description={`${collection.requestNumber}, collected by ${collection.assignedPhlebotomistName ?? 'an unassigned person'}`}
    >
      <div className="space-y-4 text-sm">
        <p className="font-semibold text-foreground">{collection.patientName}</p>
        {collection.samples.length === 0 ? (
          <p className="text-muted-foreground">No tube barcodes were recorded during the visit.</p>
        ) : (
          <ul className="space-y-2">
            {collection.samples.map((sample) => (
              <li key={sample.id}>
                <label className="flex items-center gap-2.5 p-2.5 rounded-md border border-border cursor-pointer">
                  <Checkbox checked={receivedIds.includes(sample.id)} onChange={() => toggleTube(sample.id)} />
                  <span className="font-mono font-bold">{sample.barcode}</span>
                  <span className="text-xs text-muted-foreground">{TUBE_LABELS[sample.tubeType]}</span>
                </label>
              </li>
            ))}
          </ul>
        )}
        {missingCount > 0 && (
          <p className="p-3 rounded-lg border border-amber-300 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200">
            {missingCount} {missingCount === 1 ? 'tube is' : 'tubes are'} not ticked. LabOS does not record missing tubes, so
            sort this out with the person who collected before you continue.
          </p>
        )}
        <FormError title="The samples were not checked in" error={updateStatus.error} />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            type="button"
            disabled={updateStatus.isPending}
            onClick={() => updateStatus.mutate({ id: collection.id, dto: { status: 'DELIVERED_TO_LAB' } }, { onSuccess: onClose })}
          >
            {updateStatus.isPending ? 'Saving…' : 'Samples received'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
