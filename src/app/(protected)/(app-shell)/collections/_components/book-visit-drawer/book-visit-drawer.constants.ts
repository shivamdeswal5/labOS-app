import { formatVisitTime } from '@/lib/visit-time';

export const TIME_SLOTS = [
  '06:00-07:00', '07:00-08:00', '08:00-09:00', '09:00-10:00', '10:00-11:00', '11:00-12:00',
  '12:00-13:00', '16:00-17:00', '17:00-18:00', '18:00-19:00',
].map((slot) => ({ value: slot, label: formatVisitTime(slot) }));

export const DAY_OPTIONS = [
  { value: 'TODAY', label: 'Today' },
  { value: 'TOMORROW', label: 'Tomorrow' },
  { value: 'OTHER', label: 'Another day' },
];
