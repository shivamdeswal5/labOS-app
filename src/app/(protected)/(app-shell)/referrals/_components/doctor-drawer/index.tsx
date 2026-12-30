'use client';
'use no memo';

import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormError } from '@/components/form/form-error';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import { useCreateDoctor } from '@/features/referrals/create-doctor/use-create-doctor';
import type { DoctorDetails, ReferringDoctor } from '@/features/referrals/referrals.interface';
import { useUpdateDoctor } from '@/features/referrals/update-doctor/use-update-doctor';
import { shortDoctorName } from '@/lib/doctor-name';
import { toIndianMobile } from '@/lib/phone';
import { findTwin } from '../../doctors.formatter';
import { doctorSchema, type DoctorValues } from './doctor-drawer.schema';

interface DoctorDrawerProps {
  /** Left out for a new doctor. */
  doctor?: ReferringDoctor;
  doctors: ReferringDoctor[];
  onClose: () => void;
  onSaved: (doctor: DoctorDetails) => void;
  onOpenDoctor: (doctorId: string) => void;
}

export function DoctorDrawer({ doctor, doctors, onClose, onSaved, onOpenDoctor }: DoctorDrawerProps) {
  const createDoctor = useCreateDoctor();
  const updateDoctor = useUpdateDoctor();
  const saveDoctor = doctor ? updateDoctor : createDoctor;
  const { control, handleSubmit } = useForm<DoctorValues>({
    resolver: zodResolver(doctorSchema),
    defaultValues: { name: doctor?.name ?? '', clinic: doctor?.clinic ?? '', phone: doctor?.phone ?? '', notes: doctor?.notes ?? '' },
  });
  const [name, phone] = useWatch({ control, name: ['name', 'phone'] });
  const twin = findTwin(doctors, { name, phone }, doctor?.id);

  const save = handleSubmit((values) => {
    const details = { ...values, phone: toIndianMobile(values.phone) ?? values.phone };
    if (doctor) updateDoctor.mutate({ id: doctor.id, ...details }, { onSuccess: onSaved });
    else createDoctor.mutate(details, { onSuccess: onSaved });
  });

  return (
    <Drawer isOpen onClose={onClose} title={doctor ? 'Edit details' : 'Add a doctor'} isFullOnPhone>
      <form onSubmit={save} noValidate className="space-y-5 pt-1">
        <TextField control={control} name="name" label="Name" placeholder="Dr" autoComplete="off" />
        <TextField control={control} name="clinic" label="Clinic or hospital" autoComplete="off" />
        <TextField control={control} name="phone" label="Phone" type="tel" autoComplete="off" />
        {twin && (
          <p role="status" className="rounded-[14px] bg-caution-wash px-4 py-3 text-caution">
            <b className="font-semibold">{shortDoctorName(twin.name)}</b> already has this name or phone number.{' '}
            <Button type="button" variant="link" size="sm" onClick={() => onOpenDoctor(twin.id)} className="px-0">
              Open
            </Button>
          </p>
        )}
        <TextField control={control} name="notes" label="Note" placeholder="For example, the best time to phone" autoComplete="off" />
        <DrawerFoot>
          <FormError title="The doctor was not saved" error={saveDoctor.error} />
          <Button type="submit" disabled={saveDoctor.isPending} className="w-full">
            {saveDoctor.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DrawerFoot>
      </form>
    </Drawer>
  );
}
