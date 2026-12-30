import type { OutsourcedTest, OutsourcedTestStatus } from '@/features/referrals/referrals.interface';
import { dayInIndia, formatMoment } from '@/lib/formatters';

const DAY_MS = 86_400_000;

/** In the order of the work: what must go out, what is awaited, what came back. */
export const SEND_OUT_GROUPS: { status: OutsourcedTestStatus; title: string }[] = [
  { status: 'PENDING', title: 'Not sent yet' },
  { status: 'SENT', title: 'Waiting for a result' },
  { status: 'RECEIVED', title: 'Result is here' },
  { status: 'CANCELLED', title: 'Cancelled' },
];

/** Calendar days at the other lab. Null when it was not sent, or without a date. */
export const daysAway = ({ sentAt }: Pick<OutsourcedTest, 'sentAt'>, now: number): number | null =>
  sentAt ? Math.round((Date.parse(dayInIndia(now)) - Date.parse(dayInIndia(sentAt))) / DAY_MS) : null;

/** The large words on top of an opened test. */
export function headlineOf(test: OutsourcedTest, now: number): { star: string; text: string } {
  const lab = test.referenceLabName;
  if (test.status === 'PENDING') return { star: 'Send', text: `to ${lab}` };
  if (test.status === 'RECEIVED') return { star: 'Here', text: `from ${lab}` };
  if (test.status === 'CANCELLED') return { star: 'Cancelled', text: '' };
  const days = daysAway(test, now);
  return days ? { star: String(days), text: `${days === 1 ? 'day' : 'days'} at ${lab}` } : { star: 'Sent', text: `${days === 0 ? 'today ' : ''}to ${lab}` };
}

export interface HistoryLine {
  at: string;
  text: string;
}

/** What happened, oldest first. */
export function historyOf({ createdAt, sentAt, receivedAt, receivedByName, courierName, courierTrackingNumber }: OutsourcedTest): HistoryLine[] {
  const courier = [courierName && `with ${courierName}`, courierTrackingNumber && `number ${courierTrackingNumber}`].filter(Boolean).join(', ');
  return [
    { at: formatMoment(createdAt), text: 'Added to the list' },
    ...(sentAt ? [{ at: formatMoment(sentAt), text: courier ? `Sent ${courier}` : 'Sent' }] : []),
    ...(receivedAt ? [{ at: formatMoment(receivedAt), text: `Result typed in${receivedByName ? ` by ${receivedByName}` : ''}` }] : []),
  ];
}
