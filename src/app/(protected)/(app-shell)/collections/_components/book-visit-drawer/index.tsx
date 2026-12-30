'use client';

import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckboxField } from '@/components/form/checkbox-field';
import { ChoiceField } from '@/components/form/choice-field';
import { FormError } from '@/components/form/form-error';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { LoadErrors } from '@/components/shared/load-errors';
import { PhoneMatches } from '@/components/shared/phone-matches';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import type { CollectionRequest } from '@/features/collections/collections.interface';
import { useCreateCollection } from '@/features/collections/create-collection/use-create-collection';
import type { MasterPanel } from '@/features/panels/panels.interface';
import { useSearchPatients } from '@/features/patients/list-patients/use-list-patients';
import type { Patient } from '@/features/patients/patients.interface';
import { todayInIndia } from '@/lib/formatters';
import { AGE_UNIT_OPTIONS, SEX_OPTIONS } from '@/lib/patient-options';
import { toIndianMobile } from '@/lib/phone';
import { useCollectors } from '../../use-collectors';
import { TestsField } from './_components/tests-field';
import { DAY_OPTIONS } from './book-visit-drawer.constants';
import { dateOf, emptyBooking, fromPatient, slotsFor, toCreateCollectionRequest } from './book-visit-drawer.formatter';
import { bookVisitSchema, type BookVisitValues } from './book-visit-drawer.schema';

interface BookVisitDrawerProps {
  panels: MasterPanel[];
  onClose: () => void;
  onBooked: (visit: CollectionRequest) => void;
}

/** Filled in while the patient is on the phone: their number comes first and finds them again. */
export function BookVisitDrawer({ panels, onClose, onBooked }: BookVisitDrawerProps) {
  const { collectors, error: collectorsError } = useCollectors();
  const createVisit = useCreateCollection();
  const { control, handleSubmit, setValue } = useForm<BookVisitValues>({
    resolver: zodResolver(bookVisitSchema),
    defaultValues: emptyBooking(),
  });
  const [patientId, phone, day, date, timeSlot, testNames] = useWatch({ control, name: ['patientId', 'phone', 'day', 'date', 'timeSlot', 'testNames'] });
  const fastingTests = panels.filter((panel) => panel.needsFasting && testNames.includes(panel.name)).map(({ name }) => name).join(', ');
  const needsFasting = fastingTests !== '';
  const mobile = toIndianMobile(phone);
  const { patients: phoneMatches = [] } = useSearchPatients(mobile?.slice(-10) ?? '');
  const slots = slotsFor(dateOf({ day, date }));
  // Another number is another patient, and a time that is over cannot be kept when the day changes.
  const isKnown = phoneMatches.some(({ id }) => id === patientId);
  const isSlotOver = timeSlot !== '' && !slots.some(({ value }) => value === timeSlot);

  // A test that needs fasting ticks the box. Unticking it by hand stays possible.
  useEffect(() => {
    if (needsFasting) setValue('isFastingRequired', true);
  }, [needsFasting, setValue]);

  const fillIn = (patient: Patient) => {
    for (const [name, value] of Object.entries(fromPatient(patient))) setValue(name as keyof BookVisitValues, value, { shouldDirty: true });
  };
  const save = handleSubmit((values) => {
    const collector = collectors.find(({ id }) => id === values.collectorId);
    createVisit.mutate(toCreateCollectionRequest({ ...values, patientId: isKnown ? values.patientId : '' }, collector), { onSuccess: onBooked });
  });
  const submit: typeof save = (event) => {
    if (isSlotOver) setValue('timeSlot', '');
    return save(event);
  };

  return (
    <Drawer isOpen onClose={onClose} title="Book a visit" isFullOnPhone>
      <form onSubmit={submit} noValidate className="space-y-5 pt-1">
        <LoadErrors errors={[collectorsError]} />
        <TextField control={control} name="phone" label="Phone" type="tel" autoComplete="off" placeholder="We look for the patient by phone" />
        {!isKnown && <PhoneMatches patients={phoneMatches} onSelect={fillIn} />}
        <TextField control={control} name="name" label="Name" autoComplete="off" />
        <div className="grid grid-cols-2 items-start gap-3">
          <TextField control={control} name="age" label="Age" inputMode="numeric" maxLength={3} autoComplete="off" />
          <SelectField control={control} name="ageUnit" label="Age in" options={AGE_UNIT_OPTIONS} />
        </div>
        <ChoiceField control={control} name="sex" label="Sex" options={SEX_OPTIONS} />
        <TextField control={control} name="address" label="Address and landmark" autoComplete="off" />
        <ChoiceField control={control} name="day" label="Day" options={DAY_OPTIONS} />
        {day === 'OTHER' && <TextField control={control} name="date" label="Date" type="date" min={todayInIndia()} />}
        {slots.length > 0 ? (
          <ChoiceField control={control} name="timeSlot" label="Time" options={slots} />
        ) : (
          <p className="text-muted-foreground">No more visits today. Choose another day.</p>
        )}
        <TestsField control={control} panels={panels} />
        <CheckboxField
          control={control}
          name="isFastingRequired"
          label="They must be fasting"
          description={needsFasting ? `Needed for ${fastingTests}. The WhatsApp message will say so.` : 'The WhatsApp message will say so.'}
          className="rounded-lg border border-border px-3.5 py-3 has-checked:border-primary has-checked:bg-chosen"
        />
        <ChoiceField
          control={control}
          name="collectorId"
          label="Who goes"
          options={[{ value: '', label: 'Decide later' }, ...collectors.map(({ id, fullName }) => ({ value: id, label: fullName }))]}
        />
        <TextField control={control} name="note" label="Note for the visit" autoComplete="off" />
        <DrawerFoot>
          <FormError title="The visit was not booked" error={createVisit.error} />
          <Button type="submit" disabled={createVisit.isPending} className="w-full">
            {createVisit.isPending ? 'Saving…' : 'Book the visit'}
          </Button>
        </DrawerFoot>
      </form>
    </Drawer>
  );
}
