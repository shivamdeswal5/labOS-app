'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Pencil, Phone, Plus } from 'lucide-react';
import { RecordBar, RecordFoot, RecordHero, RecordSheet } from '@/components/layout/split-page';
import { Button, type ButtonProps } from '@/components/ui/button';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import type { ReferringDoctor } from '@/features/referrals/referrals.interface';
import { useRBAC } from '@/hooks/use-rbac';
import { shortDoctorName } from '@/lib/doctor-name';
import { formatPhone } from '@/lib/phone';
import { whatsAppLink } from '@/lib/whatsapp-link';
import { DoctorDrawer } from '../doctor-drawer';
import { DoctorReports } from './_components/doctor-reports';
import { LabMessageDrawer } from './_components/lab-message-drawer';

interface DoctorRecordProps {
  doctor: ReferringDoctor;
  /** Everyone, to warn about a repeated name or phone number. */
  doctors: ReferringDoctor[];
  onOpenDoctor: (doctorId: string) => void;
  onBack: () => void;
}

/** One doctor: how many patients they sent, whether to phone them now, and the reports they wait for. */
export function DoctorRecord({ doctor, doctors, onOpenDoctor, onBack }: DoctorRecordProps) {
  const { can } = useRBAC();
  const [openDrawer, setOpenDrawer] = useState<'EDIT' | 'MESSAGE' | null>(null);
  const closeDrawer = () => setOpenDrawer(null);

  const { phone, clinic, patientsThisMonth, patientsLastMonth, timedReportCount, onTimeReportCount } = doctor;
  const name = shortDoctorName(doctor.name);
  const degrees = doctor.name.slice(name.length + 1).trim();

  const phoneButton = (variant: ButtonProps['variant']) =>
    phone && (
      <Button asChild variant={variant}>
        <a href={`tel:${phone}`}>
          <Phone className="size-4.5" />
          Phone
        </a>
      </Button>
    );
  const newSampleButton = (variant: ButtonProps['variant'], label: string) =>
    can('REPORTS:CREATE') && (
      <Button asChild variant={variant}>
        <Link href={`/reports/new?doctorId=${doctor.id}`}>
          <Plus className="size-4.5" />
          {label}
        </Link>
      </Button>
    );

  return (
    <>
      <RecordBar title={name} subtitle={clinic ?? 'No clinic'} backLabel="Back to all doctors" onBack={onBack}>
        {can('DOCTORS:EDIT') && (
          <Button type="button" variant="ghost" size="icon" onClick={() => setOpenDrawer('EDIT')} aria-label="Edit details" className="hover:bg-white/10">
            <Pencil className="size-5" />
          </Button>
        )}
        {phone && (
          <Button asChild variant="ghost" size="icon" className="hover:bg-white/10">
            <a href={whatsAppLink(phone)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp this doctor">
              <WhatsAppIcon className="size-5" />
            </a>
          </Button>
        )}
      </RecordBar>

      <RecordHero>
        <div className="hidden flex-wrap items-center gap-x-3 gap-y-4 sm:flex">
          <div className="min-w-0 flex-[1_1_280px]">
            <h1 className="text-[44px] leading-[1.05] font-medium tracking-[-0.03em] wrap-anywhere">{name}</h1>
            <p className="mt-2.5 text-base text-deep-muted">{[degrees, clinic, phone && formatPhone(phone)].filter(Boolean).join(', ')}</p>
          </div>
          {can('DOCTORS:EDIT') && (
            <Button type="button" variant="onDeep" onClick={() => setOpenDrawer('EDIT')}>
              <Pencil className="size-4.5" />
              Edit details
            </Button>
          )}
          {phone && (
            <Button asChild variant="onDeep">
              <a href={whatsAppLink(phone)} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="size-4.5" />
                WhatsApp
              </a>
            </Button>
          )}
          {phoneButton('mint')}
        </div>
        <div className="sm:mt-10 sm:flex sm:flex-wrap sm:items-end sm:justify-between sm:gap-6">
          <div>
            <p className="flex items-baseline gap-2.5">
              <span className="text-[44px] leading-none font-medium tracking-[-0.045em] sm:text-[88px] sm:leading-[.95]">{patientsThisMonth}</span>
              <span className="text-lg font-medium tracking-tight sm:text-2xl">{patientsThisMonth === 1 ? 'patient' : 'patients'} this month</span>
            </p>
            <p className="mt-1.5 text-deep-muted sm:mt-3.5 sm:text-base">
              {patientsLastMonth} last month
              {timedReportCount > 0 && `. ${onTimeReportCount} of ${timedReportCount} reports on time`}
            </p>
          </div>
          <div className="hidden sm:block">{newSampleButton('onDeep', 'New sample from this doctor')}</div>
        </div>
      </RecordHero>

      <RecordSheet aria-label="Reports and notes">
        <DoctorReports doctor={doctor} />
        {doctor.notes && (
          <section>
            <h2 className="mb-1.5 text-xl font-semibold tracking-tight">Note</h2>
            <p className="wrap-anywhere whitespace-pre-line">{doctor.notes}</p>
          </section>
        )}
        {phone && (
          <Button type="button" variant="link" onClick={() => setOpenDrawer('MESSAGE')} className="px-0">
            Send them a message about your lab
          </Button>
        )}
      </RecordSheet>
      <RecordFoot>
        {newSampleButton('outline', 'New sample')}
        {phoneButton('default')}
      </RecordFoot>

      {openDrawer === 'EDIT' && (
        <DoctorDrawer
          doctor={doctor}
          doctors={doctors}
          onClose={closeDrawer}
          onSaved={closeDrawer}
          onOpenDoctor={(id) => {
            closeDrawer();
            onOpenDoctor(id);
          }}
        />
      )}
      {openDrawer === 'MESSAGE' && phone && <LabMessageDrawer doctorName={name} phone={phone} onClose={closeDrawer} />}
    </>
  );
}
