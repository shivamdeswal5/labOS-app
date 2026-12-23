'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormError } from '@/components/form/form-error';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useCancelCollection } from '@/features/collections/cancel-collection/use-cancel-collection';
import type { CollectionRequest } from '@/features/collections/collections.interface';

interface CancelBookingModalProps {
  collection: CollectionRequest;
  onClose: () => void;
}

const cancelSchema = z.object({ cancellationReason: z.string().trim().min(1, 'Enter the reason').max(300, 'The reason is too long') });

export function CancelBookingModal({ collection, onClose }: CancelBookingModalProps) {
  const cancelCollection = useCancelCollection();
  const { control, handleSubmit } = useForm({ resolver: zodResolver(cancelSchema), defaultValues: { cancellationReason: '' } });

  const cancelBooking = handleSubmit((dto) => cancelCollection.mutate({ id: collection.id, dto }, { onSuccess: onClose }));

  return (
    <Modal isOpen onClose={onClose} title="Cancel booking" description={`${collection.requestNumber}, ${collection.patientName}`}>
      <form onSubmit={cancelBooking} noValidate className="space-y-4">
        <TextField control={control} name="cancellationReason" label="Reason" required placeholder="For example the patient is not at home" />
        <FormError title="The booking was not cancelled" error={cancelCollection.error} />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Keep booking
          </Button>
          <Button type="submit" variant="destructive" disabled={cancelCollection.isPending}>
            {cancelCollection.isPending ? 'Cancelling…' : 'Cancel booking'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
