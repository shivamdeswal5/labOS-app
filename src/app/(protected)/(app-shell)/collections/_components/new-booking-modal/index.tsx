'use client';

import { useController, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckboxField } from '@/components/form/checkbox-field';
import { FormError } from '@/components/form/form-error';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { TextareaField } from '@/components/form/textarea-field';
import { LoadErrors } from '@/components/shared/load-errors';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Modal } from '@/components/ui/modal';
import type { CollectionRequest } from '@/features/collections/collections.interface';
import { useCreateCollection } from '@/features/collections/create-collection/use-create-collection';
import { useListPanels } from '@/features/panels/list-panels/use-list-panels';
import { todayInIndia } from '@/lib/formatters';
import { AGE_UNIT_OPTIONS, SEX_OPTIONS } from '@/lib/patient-options';
import { useCollectors } from '../../use-collectors';
import { TIME_SLOTS } from './new-booking-modal.constants';
import { emptyBooking, toCreateCollectionRequest } from './new-booking-modal.formatter';
import { newBookingSchema, type NewBookingValues } from './new-booking-modal.schema';

interface NewBookingModalProps {
  onClose: () => void;
  onBooked: (booking: CollectionRequest) => void;
}

export function NewBookingModal({ onClose, onBooked }: NewBookingModalProps) {
  const { collectors, error: collectorsError } = useCollectors();
  const { data: panels = [], error: panelsError } = useListPanels();
  const createCollection = useCreateCollection();
  const { control, handleSubmit } = useForm<NewBookingValues>({
    resolver: zodResolver(newBookingSchema),
    defaultValues: emptyBooking(),
  });
  const { field: testsField } = useController({ control, name: 'testNames' });

  const toggleTest = (name: string) =>
    testsField.onChange(
      testsField.value.includes(name) ? testsField.value.filter((test) => test !== name) : [...testsField.value, name],
    );

  const saveBooking = handleSubmit((values) => {
    const collector = collectors.find((member) => member.id === values.collectorId);
    createCollection.mutate(toCreateCollectionRequest(values, collector), { onSuccess: onBooked });
  });

  return (
    <Modal isOpen onClose={onClose} title="New home collection" size="2xl">
      <form onSubmit={saveBooking} noValidate className="space-y-5">
        <LoadErrors errors={[collectorsError, panelsError]} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
          <TextField control={control} name="patientName" label="Patient name" required />
          <TextField control={control} name="patientPhone" label="Mobile number" type="tel" required placeholder="98123 45678" />
          <div className="grid grid-cols-2 gap-2 items-start">
            <TextField control={control} name="age" label="Age" inputMode="numeric" />
            <SelectField control={control} name="ageUnit" label="Age in" options={AGE_UNIT_OPTIONS} />
          </div>
          <SelectField control={control} name="sex" label="Sex" required placeholder="Choose…" options={SEX_OPTIONS} />
          <TextareaField control={control} name="address" label="Address and landmark" required rows={2} className="sm:col-span-2" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start pt-4 border-t border-border">
          <TextField control={control} name="preferredDate" label="Date" type="date" required min={todayInIndia()} />
          <SelectField control={control} name="timeSlot" label="Time" required options={TIME_SLOTS} />
          <CheckboxField
            control={control}
            name="isFastingRequired"
            label="The patient must be fasting"
            description="Shown on the booking and in the WhatsApp message you send."
            className="sm:col-span-2"
          />
        </div>

        <fieldset className="space-y-2 pt-4 border-t border-border">
          <legend className="sr-only">Tests</legend>
          <p className="text-xs font-semibold text-muted-foreground">Tests</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto">
            {panels.map((panel) => (
              <label key={panel.id} className="flex items-center gap-2 p-2 rounded-md border border-border text-xs cursor-pointer">
                <Checkbox checked={testsField.value.includes(panel.name)} onChange={() => toggleTest(panel.name)} />
                {panel.name}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start pt-4 border-t border-border">
          <SelectField
            control={control}
            name="collectorId"
            label="Who goes"
            placeholder="Decide later"
            options={collectors.map((member) => ({ value: member.id, label: member.fullName }))}
          />
          <TextField control={control} name="specialInstructions" label="Note for the visit" />
        </div>

        <FormError title="The booking was not saved" error={createCollection.error} />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={createCollection.isPending}>
            {createCollection.isPending ? 'Saving…' : 'Save booking'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
