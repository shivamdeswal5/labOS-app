import type { CollectionRequest, CollectionStatus } from '@/features/collections/collections.interface';

export interface BookingFilter {
  search: string;
  status: CollectionStatus | 'ALL';
  isFastingOnly: boolean;
}

export function filterBookings(collections: CollectionRequest[], { search, status, isFastingOnly }: BookingFilter): CollectionRequest[] {
  const term = search.trim().toLowerCase();
  return collections.filter(
    (booking) =>
      (status === 'ALL' || booking.status === status) &&
      (!isFastingOnly || booking.isFastingRequired) &&
      [booking.requestNumber, booking.patientName, booking.patientPhone, booking.address, booking.assignedPhlebotomistName].some((text) =>
        (text ?? '').toLowerCase().includes(term),
      ),
  );
}
