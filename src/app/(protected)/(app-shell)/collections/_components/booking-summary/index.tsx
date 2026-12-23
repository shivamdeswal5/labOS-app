import { Calendar, CheckCircle2, Truck, UserX } from 'lucide-react';
import { StatCard } from '@/components/shared/stat-card';
import type { CollectionRequest, CollectionStatus } from '@/features/collections/collections.interface';

export function BookingSummary({ collections }: { collections: CollectionRequest[] }) {
  const countWithStatus = (...statuses: CollectionStatus[]) =>
    collections.filter((collection) => statuses.includes(collection.status)).length;
  const active = collections.filter((collection) => collection.status !== 'CANCELLED');

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <StatCard label="Bookings" value={active.length} detail={`${active.filter((booking) => booking.isFastingRequired).length} fasting`} icon={Calendar} />
      <StatCard label="Nobody assigned" value={countWithStatus('REQUESTED')} icon={UserX} />
      <StatCard label="Out for collection" value={countWithStatus('IN_TRANSIT', 'SAMPLE_COLLECTED')} icon={Truck} />
      <StatCard label="Received at the lab" value={countWithStatus('DELIVERED_TO_LAB')} icon={CheckCircle2} />
    </div>
  );
}
