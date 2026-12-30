'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { FormError } from '@/components/form/form-error';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import type { OutsourcedTest } from '@/features/referrals/referrals.interface';
import { useUpdateOutsourcedStatus } from '@/features/referrals/update-outsourced-status/use-update-outsourced-status';

const sendSchema = z.object({
  referenceLabName: z.string().trim().min(2, 'Type which lab').max(100, 'The lab name is too long'),
  courierName: z.string().trim().min(1, 'Type who takes it there').max(100, 'Use at most 100 characters'),
  courierTrackingNumber: z.string().trim().max(100, 'Use at most 100 characters'),
});
type SendValues = z.infer<typeof sendSchema>;

/** The sample leaves the lab: where to, and in whose hands. */
export function SendDrawer({ sendOut, onClose }: { sendOut: OutsourcedTest; onClose: () => void }) {
  const updateStatus = useUpdateOutsourcedStatus();
  const { control, handleSubmit } = useForm<SendValues>({
    resolver: zodResolver(sendSchema),
    defaultValues: {
      referenceLabName: sendOut.referenceLabName,
      courierName: sendOut.courierName ?? '',
      courierTrackingNumber: sendOut.courierTrackingNumber ?? '',
    },
  });
  const save = handleSubmit((values) => updateStatus.mutate({ id: sendOut.id, dto: { status: 'SENT', ...values } }, { onSuccess: onClose }));

  return (
    <Drawer isOpen onClose={onClose} title="Send to another lab" description={`${sendOut.testName} for ${sendOut.patientName}`} isFullOnPhone>
      <form onSubmit={save} noValidate className="space-y-5 pt-1">
        <TextField control={control} name="referenceLabName" label="Which lab" autoComplete="off" />
        <TextField control={control} name="courierName" label="Who takes it there" placeholder="A courier, or a person" autoComplete="off" />
        <TextField control={control} name="courierTrackingNumber" label="Tracking number, if there is one" autoComplete="off" />
        <DrawerFoot>
          <FormError title="This was not saved" error={updateStatus.error} />
          <Button type="submit" disabled={updateStatus.isPending} className="w-full">
            {updateStatus.isPending ? 'Saving…' : 'Mark as sent'}
          </Button>
        </DrawerFoot>
      </form>
    </Drawer>
  );
}
