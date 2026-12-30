'use client';

import { Phone } from 'lucide-react';
import { FormError } from '@/components/form/form-error';
import { Button } from '@/components/ui/button';
import { useRecordDoctorTold } from '@/features/reports/record-doctor-told/use-record-doctor-told';
import type { DoctorToPhone as DoctorToPhoneItem } from '@/features/reports/reports.interface';
import { shortDoctorName } from '@/lib/doctor-name';
import { cn } from '@/lib/utils';

interface DoctorToPhoneProps {
  item: DoctorToPhoneItem;
  /** Left out where the page is already about this patient. */
  isPatientNamed?: boolean;
  className?: string;
}

/** A critical result somebody has to phone about now. It goes away only when a person says it was done. */
export function DoctorToPhone({ item, isPatientNamed, className }: DoctorToPhoneProps) {
  const recordTold = useRecordDoctorTold(item.reportId);
  const { doctorName, doctorPhone, patientName, patientPhone, results } = item;
  const person = doctorName ? shortDoctorName(doctorName) : patientName;
  const phone = doctorName ? doctorPhone : patientPhone;
  const found = results.map(({ parameterName, value, unit }) => `${parameterName} ${value}${unit ? ` ${unit}` : ''}`).join(', ');

  return (
    <section aria-label={`Phone ${person}`} className={cn('rounded-2xl bg-critical-wash px-4 py-3.5 text-[#8c1d17] inset-ring inset-ring-critical-line', className)}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <p className="min-w-0 flex-[1_1_200px]">
          <strong className="block font-semibold">Phone {person}</strong>
          {isPatientNamed && doctorName && `${patientName}: `}
          {found}, critical
        </p>
        <div className="flex gap-2">
          {phone && (
            <Button asChild variant="outline">
              <a href={`tel:${phone}`} aria-label={`Phone ${person}`}>
                <Phone className="size-4.5" />
                Phone
              </a>
            </Button>
          )}
          <Button type="button" variant="outline" onClick={() => recordTold.mutate()} disabled={recordTold.isPending}>
            {recordTold.isPending ? 'Saving…' : doctorName ? 'Doctor told' : 'Patient told'}
          </Button>
        </div>
      </div>
      {recordTold.isError && (
        <div className="mt-3">
          <FormError title="This was not saved" error={recordTold.error} />
        </div>
      )}
    </section>
  );
}
