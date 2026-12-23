import type { CollectionRequest } from '@/features/collections/collections.interface';
import { formatDate } from '@/lib/formatters';
import { BookingStatusBadge } from '../../../booking-status-badge';

interface BookingCardProps {
  booking: CollectionRequest;
  onSelect: (id: string) => void;
}

export function BookingCard({ booking, onSelect }: BookingCardProps) {
  return (
    <button type="button" onClick={() => onSelect(booking.id)} className="w-full p-4 text-left text-xs space-y-1 hover:bg-secondary/40">
      <span className="flex items-center justify-between gap-2">
        <span className="font-semibold text-sm text-foreground">{booking.patientName}</span>
        <BookingStatusBadge status={booking.status} />
      </span>
      <span className="block text-foreground">
        {formatDate(booking.preferredDate)}, {booking.timeSlot}
        {booking.isFastingRequired && <span className="font-semibold text-amber-700 dark:text-amber-300"> · Fasting</span>}
      </span>
      <span className="block text-muted-foreground line-clamp-1">{booking.address}</span>
      <span className="block text-muted-foreground">
        <span className="font-mono">{booking.requestNumber}</span> · {booking.assignedPhlebotomistName || 'Nobody assigned'}
      </span>
    </button>
  );
}
