'use client';

import { useState } from 'react';
import { FormError } from '@/components/form/form-error';
import type { CollectionRequest } from '@/features/collections/collections.interface';
import { useUpdateCollectionStatus } from '@/features/collections/update-collection-status/use-update-collection-status';
import { AssignCollectorModal } from './_components/assign-collector-modal';
import { BookingDetails } from './_components/booking-details';
import { BookingProgress, type BookingAction } from './_components/booking-progress';
import { CancelBookingModal } from './_components/cancel-booking-modal';
import { CheckInModal } from './_components/check-in-modal';
import { SampleTubes } from './_components/sample-tubes';

/** One booking: who and where, its tubes, and the next step. */
export function BookingPanel({ collection }: { collection: CollectionRequest }) {
  const updateStatus = useUpdateCollectionStatus();
  const [openDialog, setOpenDialog] = useState<'ASSIGN' | 'CHECK_IN' | 'CANCEL' | null>(null);
  const closeDialog = () => setOpenDialog(null);

  const startAction = (action: BookingAction) => {
    if (action === 'ASSIGN' || action === 'CHECK_IN' || action === 'CANCEL') return setOpenDialog(action);
    updateStatus.mutate({ id: collection.id, dto: { status: action } });
  };

  return (
    <div className="bg-card border border-border rounded-lg shadow-2xs divide-y divide-border">
      <BookingDetails collection={collection} />
      <SampleTubes collection={collection} />
      <div className="p-4 space-y-3">
        <BookingProgress collection={collection} onAction={startAction} isUpdating={updateStatus.isPending} />
        <FormError title="The booking was not updated" error={updateStatus.error} />
      </div>

      {openDialog === 'ASSIGN' && <AssignCollectorModal collection={collection} onClose={closeDialog} />}
      {openDialog === 'CHECK_IN' && <CheckInModal collection={collection} onClose={closeDialog} />}
      {openDialog === 'CANCEL' && <CancelBookingModal collection={collection} onClose={closeDialog} />}
    </div>
  );
}
