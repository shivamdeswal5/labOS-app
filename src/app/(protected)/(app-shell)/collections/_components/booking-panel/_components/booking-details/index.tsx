'use client';

import { ExternalLink, MapPin, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import type { CollectionRequest } from '@/features/collections/collections.interface';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { formatDate } from '@/lib/formatters';
import { describeAgeAndSex } from '@/lib/patient-age';
import { toIndianMobile } from '@/lib/phone';

export function BookingDetails({ collection }: { collection: CollectionRequest }) {
  const { data: lab } = useGetLab();
  const visitTime = `${formatDate(collection.preferredDate)}, ${collection.timeSlot}`;

  const message = [
    `Hello ${collection.patientName}, your home sample collection${lab?.name ? ` with ${lab.name}` : ''} is booked for ${visitTime} (booking ${collection.requestNumber}).`,
    collection.assignedPhlebotomistName && `${collection.assignedPhlebotomistName} will visit you.`,
    collection.isFastingRequired && 'Please do not eat before the visit.',
  ]
    .filter(Boolean)
    .join(' ');
  const whatsAppNumber = (toIndianMobile(collection.patientPhone) ?? collection.patientPhone).replace(/\D/g, '');

  return (
    <div className="p-4 space-y-3 text-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-muted-foreground">{collection.requestNumber}</p>
          <h2 className="text-lg font-bold text-foreground">{collection.patientName}</h2>
          <p className="text-muted-foreground">{describeAgeAndSex({ age: collection.patientAge, sex: collection.patientSex })}</p>
        </div>
        <div className="flex gap-2">
          <Button asChild size="sm" variant="outline" className="gap-1.5">
            <a href={`https://wa.me/${whatsAppNumber}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="w-3.5 h-3.5" />
              WhatsApp
            </a>
          </Button>
          <Button asChild size="sm" variant="outline" className="gap-1.5">
            <a href={`tel:${collection.patientPhone}`}>
              <Phone className="w-3.5 h-3.5" />
              Call
            </a>
          </Button>
        </div>
      </div>

      <div className="p-3 rounded-md bg-secondary/50 border border-border space-y-2">
        <p className="font-semibold text-sm text-foreground">{visitTime}</p>
        {collection.isFastingRequired && <p className="font-semibold text-amber-700 dark:text-amber-300">The patient must be fasting</p>}
        <p className="flex items-start gap-1.5 text-foreground">
          <MapPin className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
          <span>
            {collection.address}{' '}
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(collection.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary font-medium hover:underline"
            >
              Open map
              <ExternalLink className="w-3 h-3" />
            </a>
          </span>
        </p>
        {collection.specialInstructions && <p className="text-muted-foreground">Note: {collection.specialInstructions}</p>}
        {collection.cancellationReason && <p className="text-destructive">Cancelled: {collection.cancellationReason}</p>}
      </div>
    </div>
  );
}
