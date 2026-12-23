'use client';
'use no memo';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { FormError } from '@/components/form/form-error';
import { NumberField } from '@/components/form/number-field';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { TextareaField } from '@/components/form/textarea-field';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useCreateDoctor } from '@/features/referrals/create-doctor/use-create-doctor';
import { toIndianMobile } from '@/lib/phone';
import { addDoctorSchema, type AddDoctorValues } from './add-doctor-modal.schema';

const COMMISSION_OPTIONS = [
  { value: 'NONE', label: 'No commission' },
  { value: 'PERCENTAGE', label: 'Percentage of the bill' },
  { value: 'FLAT', label: 'Fixed amount per report' },
];

export function AddDoctorModal({ onClose }: { onClose: () => void }) {
  const createDoctor = useCreateDoctor();
  const { control, handleSubmit } = useForm<AddDoctorValues>({
    resolver: zodResolver(addDoctorSchema),
    defaultValues: { name: '', clinic: '', phone: '', email: '', commissionType: 'NONE', commissionValue: undefined, notes: '' },
  });
  const commissionType = useWatch({ control, name: 'commissionType' });

  const saveDoctor = handleSubmit((values) =>
    createDoctor.mutate(
      {
        name: values.name,
        clinic: values.clinic || undefined,
        phone: toIndianMobile(values.phone) ?? undefined,
        email: values.email || undefined,
        commissionType: values.commissionType,
        commissionValue: values.commissionType === 'NONE' ? 0 : values.commissionValue,
        notes: values.notes || undefined,
      },
      { onSuccess: onClose },
    ),
  );

  return (
    <Modal isOpen onClose={onClose} title="Add a referring doctor" size="lg">
      <form onSubmit={saveDoctor} noValidate className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField control={control} name="name" label="Doctor's name" required />
          <TextField control={control} name="clinic" label="Clinic or hospital" />
          <TextField control={control} name="phone" label="Mobile" type="tel" />
          <TextField control={control} name="email" label="Email" type="email" />
          <SelectField control={control} name="commissionType" label="Commission" options={COMMISSION_OPTIONS} />
          {commissionType !== 'NONE' && (
            <NumberField
              control={control}
              name="commissionValue"
              label={commissionType === 'PERCENTAGE' ? 'Percentage (%)' : 'Amount (₹)'}
              min={0}
              required
            />
          )}
        </div>
        <TextareaField control={control} name="notes" label="Notes" rows={2} />
        <FormError title="The doctor was not saved" error={createDoctor.error} />
        <div className="flex justify-end gap-2 pt-4 border-t border-border">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={createDoctor.isPending}>
            {createDoctor.isPending ? 'Saving…' : 'Add doctor'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
