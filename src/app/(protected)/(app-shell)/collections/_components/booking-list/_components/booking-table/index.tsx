import type { CollectionRequest } from '@/features/collections/collections.interface';
import { formatDate } from '@/lib/formatters';
import { describeAgeAndSex } from '@/lib/patient-age';
import { cn } from '@/lib/utils';
import { BookingStatusBadge } from '../../../booking-status-badge';

interface BookingTableProps {
  collections: CollectionRequest[];
  selectedId: string;
  onSelect: (id: string) => void;
}

const COLUMNS = ['Visit', 'Patient', 'Address', 'Tests', 'Who goes', 'Status'];

export function BookingTable({ collections, selectedId, onSelect }: BookingTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-muted/60 text-muted-foreground border-b border-border">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} className="py-2.5 px-3 font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {collections.map((booking) => (
            <tr
              key={booking.id}
              onClick={() => onSelect(booking.id)}
              className={cn('cursor-pointer', booking.id === selectedId ? 'bg-primary/5 dark:bg-primary/10' : 'hover:bg-muted/40')}
            >
              <td className="py-3 px-3 whitespace-nowrap">
                {/* The button makes the row reachable by keyboard. */}
                <button type="button" className="font-mono font-bold text-foreground hover:underline">
                  {booking.requestNumber}
                </button>
                <p className="text-foreground">{formatDate(booking.preferredDate)}</p>
                <p className="text-muted-foreground">{booking.timeSlot}</p>
                {booking.isFastingRequired && <p className="font-semibold text-amber-700 dark:text-amber-300">Fasting</p>}
              </td>
              <td className="py-3 px-3">
                <p className="font-semibold text-sm text-foreground">{booking.patientName}</p>
                <p className="text-muted-foreground">{describeAgeAndSex({ age: booking.patientAge, sex: booking.patientSex })}</p>
                <p className="font-mono text-muted-foreground">{booking.patientPhone}</p>
              </td>
              <td className="py-3 px-3 max-w-48 text-muted-foreground">
                <span className="line-clamp-2">{booking.address}</span>
              </td>
              <td className="py-3 px-3 max-w-56">
                <span className="line-clamp-2 text-foreground">{booking.testNames.join(', ') || 'Not chosen yet'}</span>
                {booking.samples.length > 0 && <span className="text-muted-foreground">{booking.samples.length} tubes</span>}
              </td>
              <td className="py-3 px-3 text-foreground">{booking.assignedPhlebotomistName || '—'}</td>
              <td className="py-3 px-3">
                <BookingStatusBadge status={booking.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
