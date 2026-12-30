'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MapPin, Phone } from 'lucide-react';
import { FormError } from '@/components/form/form-error';
import { RecordBar, RecordFoot, RecordHero, RecordSheet } from '@/components/layout/split-page';
import { Button, type ButtonProps } from '@/components/ui/button';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import type { CollectionRequest, CollectionStatus } from '@/features/collections/collections.interface';
import { useUpdateCollectionStatus } from '@/features/collections/update-collection-status/use-update-collection-status';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import type { MasterPanel } from '@/features/panels/panels.interface';
import { useRBAC } from '@/hooks/use-rbac';
import { describeAgeAndSex } from '@/lib/patient-age';
import { splitVisitTime } from '@/lib/visit-time';
import { whatsAppLink } from '@/lib/whatsapp-link';
import { describeDay, describePerson, visitMessage } from '../../visits.formatter';
import { ArrivedTubesDrawer } from './_components/arrived-tubes-drawer';
import { CancelVisitDrawer } from './_components/cancel-visit-drawer';
import { ChoosePersonDrawer } from './_components/choose-person-drawer';
import { TakeSamplesDrawer } from './_components/take-samples-drawer';
import { VisitDetails } from './_components/visit-details';

interface VisitRecordProps {
  visit: CollectionRequest;
  panels: MasterPanel[];
  onBack: () => void;
}

type VisitDrawer = 'PERSON' | 'SAMPLES' | 'ARRIVED' | 'CANCEL';

const ACTIONS: Partial<Record<CollectionStatus, { label: string; drawer?: VisitDrawer; permission: 'COLLECTIONS:DISPATCH' | 'COLLECTIONS:COLLECT' }>> = {
  REQUESTED: { label: 'Choose who goes', drawer: 'PERSON', permission: 'COLLECTIONS:DISPATCH' },
  ASSIGNED: { label: 'Leaving now', permission: 'COLLECTIONS:COLLECT' },
  IN_TRANSIT: { label: 'Take the samples', drawer: 'SAMPLES', permission: 'COLLECTIONS:COLLECT' },
  SAMPLE_COLLECTED: { label: 'Arrived at the lab', drawer: 'ARRIVED', permission: 'COLLECTIONS:COLLECT' },
};

/** One visit: when and where, what to take, and the one next step. */
export function VisitRecord({ visit, panels, onBack }: VisitRecordProps) {
  const { can } = useRBAC();
  const { data: lab } = useGetLab();
  const updateStatus = useUpdateCollectionStatus();
  const [openDrawer, setOpenDrawer] = useState<VisitDrawer | null>(null);
  const closeDrawer = () => setOpenDrawer(null);

  const { from, until } = splitVisitTime(visit.timeSlot);
  const person = describeAgeAndSex({ age: visit.patientAge, sex: visit.patientSex });
  const phoneLink = `tel:${visit.patientPhone}`;
  const chatLink = whatsAppLink(visit.patientPhone, visitMessage(visit, lab?.name));
  const canSendAnother = can('COLLECTIONS:DISPATCH') && (visit.status === 'ASSIGNED' || visit.status === 'IN_TRANSIT');

  const action = ACTIONS[visit.status];
  /** The same step stands in the deep area on a computer and at the bottom on a phone. */
  const nextStep = (variant: ButtonProps['variant']) => {
    if (action && can(action.permission)) {
      const { drawer } = action;
      const start = () => (drawer ? setOpenDrawer(drawer) : updateStatus.mutate({ id: visit.id, dto: { status: 'IN_TRANSIT' } }));
      return (
        <Button type="button" variant={variant} onClick={start} disabled={updateStatus.isPending}>
          {updateStatus.isPending ? 'Saving…' : action.label}
        </Button>
      );
    }
    if (visit.status !== 'DELIVERED_TO_LAB' || !can('REPORTS:CREATE')) return null;
    return (
      <Button asChild variant={variant}>
        {visit.reportId ? (
          <Link href={`/reports/${visit.reportId}/entry`}>Open the report</Link>
        ) : (
          <Link href={`/reports/new?collectionId=${visit.id}`}>Register the sample</Link>
        )}
      </Button>
    );
  };
  const phoneStep = nextStep('default');

  const openMap = (
    <Button asChild variant="onDeep" size="icon" className="sm:w-auto sm:px-4.5">
      <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(visit.address)}`} target="_blank" rel="noopener noreferrer">
        <MapPin className="size-4.5" />
        <span className="max-sm:sr-only">Open map</span>
      </a>
    </Button>
  );

  return (
    <>
      <RecordBar title={visit.patientName} subtitle={person} backLabel="Back to all visits" onBack={onBack}>
        <Button asChild variant="ghost" size="icon" className="hover:bg-white/10">
          <a href={chatLink} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp this patient">
            <WhatsAppIcon className="size-5" />
          </a>
        </Button>
        <Button asChild variant="ghost" size="icon" className="hover:bg-white/10">
          <a href={phoneLink} aria-label="Phone this patient">
            <Phone className="size-5" />
          </a>
        </Button>
      </RecordBar>

      <RecordHero>
        <div className="hidden flex-wrap items-center gap-x-3 gap-y-4 sm:flex">
          <div className="min-w-0 flex-[1_1_280px]">
            <h1 className="text-[44px] leading-[1.05] font-medium tracking-[-0.03em] wrap-anywhere">{visit.patientName}</h1>
            <p className="mt-2.5 text-base text-deep-muted">
              {person}, {visit.patientPhone}
            </p>
          </div>
          <Button asChild variant="onDeep">
            <a href={phoneLink}>
              <Phone className="size-4.5" />
              Phone
            </a>
          </Button>
          <Button asChild variant="onDeep">
            <a href={chatLink} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="size-4.5" />
              WhatsApp
            </a>
          </Button>
          {nextStep('mint')}
        </div>

        <div className="sm:mt-10 sm:flex sm:flex-wrap sm:items-end sm:gap-x-14 sm:gap-y-6">
          <div>
            <p className="text-deep-muted sm:mb-3 sm:text-base">{describeDay(visit.preferredDate)}</p>
            <p className="flex items-baseline gap-2.5">
              <span className="text-[40px] leading-none font-medium tracking-[-0.04em] sm:text-[88px] sm:leading-[.95]">{from}</span>
              <span className="text-lg text-deep-muted">{until}</span>
            </p>
          </div>
          <div className="mt-3 flex items-start gap-3 sm:mt-0 sm:flex-[1_1_300px] sm:gap-5">
            <div className="min-w-0 flex-1">
              <p className="text-base leading-snug sm:text-xl wrap-anywhere">{visit.address}</p>
              <p className="flex flex-wrap sm:mt-2 items-center gap-x-3 text-deep-muted">
                {describePerson(visit)}
                {canSendAnother && (
                  <Button type="button" variant="link" size="sm" onClick={() => setOpenDrawer('PERSON')} className="px-0 font-normal text-mint sm:text-[15px]">
                    Send someone else
                  </Button>
                )}
              </p>
            </div>
            {openMap}
          </div>
        </div>
      </RecordHero>

      <RecordSheet>
        <FormError title="The visit was not updated" error={updateStatus.error} />
        <VisitDetails visit={visit} panels={panels} onCancel={can('COLLECTIONS:COLLECT') ? () => setOpenDrawer('CANCEL') : undefined} />
      </RecordSheet>
      {phoneStep && <RecordFoot>{phoneStep}</RecordFoot>}

      {openDrawer === 'PERSON' && <ChoosePersonDrawer visit={visit} onClose={closeDrawer} />}
      {openDrawer === 'SAMPLES' && <TakeSamplesDrawer visit={visit} panels={panels} onClose={closeDrawer} onStop={() => setOpenDrawer('CANCEL')} />}
      {openDrawer === 'ARRIVED' && <ArrivedTubesDrawer visit={visit} panels={panels} onClose={closeDrawer} />}
      {openDrawer === 'CANCEL' && <CancelVisitDrawer visit={visit} onClose={closeDrawer} />}
    </>
  );
}
