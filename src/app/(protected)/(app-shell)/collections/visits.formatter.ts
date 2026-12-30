import type { CollectionRequest, CollectionStatus } from '@/features/collections/collections.interface';
import type { MasterPanel } from '@/features/panels/panels.interface';
import { PAYMENT_METHOD_LABELS } from '@/lib/billing-labels';
import { formatCurrency, formatDate, formatDayMonth, formatTime, dayInIndia, todayInIndia } from '@/lib/formatters';
import { formatVisitTime } from '@/lib/visit-time';
import type { VisitEvent, VisitGroup, VisitTube } from './visits.interface';

type GroupedPanel = Pick<MasterPanel, 'name' | 'specimens' | 'price'>;

const GROUPS: { title: string; statuses: CollectionStatus[]; isUrgent?: boolean }[] = [
  { title: 'Nobody is going yet', statuses: ['REQUESTED'], isUrgent: true },
  { title: 'To visit', statuses: ['IN_TRANSIT', 'ASSIGNED'] },
  { title: 'Taken, not at the lab yet', statuses: ['SAMPLE_COLLECTED'] },
  { title: 'At the lab', statuses: ['DELIVERED_TO_LAB'] },
  { title: 'Cancelled', statuses: ['CANCELLED'] },
];

/** Keeps the order of the backend inside each group. Empty groups are left out. */
export const groupVisits = (visits: CollectionRequest[]): VisitGroup[] =>
  GROUPS.map(({ title, statuses, isUrgent = false }) => ({
    title,
    isUrgent,
    visits: visits.filter(({ status }) => statuses.includes(status)),
  })).filter((group) => group.visits.length > 0);

export const isBeforeSamples = ({ status }: CollectionRequest): boolean => ['REQUESTED', 'ASSIGNED', 'IN_TRANSIT'].includes(status);
export const areSamplesTaken = ({ status }: CollectionRequest): boolean => ['SAMPLE_COLLECTED', 'DELIVERED_TO_LAB'].includes(status);

/** Who goes, in one line. `name` is the first name in the list and the full name on the visit. */
const PERSON_LINES: Record<CollectionStatus, (name: string) => string> = {
  REQUESTED: () => 'Nobody is going yet',
  ASSIGNED: (name) => `${name} goes`,
  IN_TRANSIT: (name) => `${name} is on the way`,
  SAMPLE_COLLECTED: (name) => `${name} has the samples`,
  DELIVERED_TO_LAB: (name) => `${name} went`,
  CANCELLED: () => 'Cancelled',
};
const personOf = ({ assignedPhlebotomistName }: CollectionRequest) => assignedPhlebotomistName ?? 'Someone';
export const describePerson = (visit: CollectionRequest): string => PERSON_LINES[visit.status](personOf(visit));
export const describePersonShort = (visit: CollectionRequest): string => PERSON_LINES[visit.status](personOf(visit).split(' ')[0]);

/** "Today", "Tomorrow", "Yesterday", or the date. */
export function describeDay(day: string): string {
  const daysAway = Math.round((Date.parse(day) - Date.parse(todayInIndia())) / 86_400_000);
  return { '-1': 'Yesterday', 0: 'Today', 1: 'Tomorrow' }[daysAway] ?? formatDate(day);
}

function nameTube(specimen: string): string {
  const cap = specimen.match(/\((\w+)[^)]*\btop\)/i)?.[1].toLowerCase();
  return cap ? `${cap[0].toUpperCase()}${cap.slice(1)} tube` : specimen;
}

const panelsOf = (visit: CollectionRequest, panels: GroupedPanel[]) => panels.filter(({ name }) => visit.testNames.includes(name));

/** The tubes that were drawn; before that, what to draw for the booked tests. Tests that share a tube share a line. */
export function tubesOf(visit: CollectionRequest, panels: GroupedPanel[]): VisitTube[] {
  const booked = panelsOf(visit, panels);
  const testsIn = (specimen: string) => booked.filter(({ specimens }) => specimens.includes(specimen)).map(({ name }) => name);
  const describe = (specimen: string) => ({ specimen, name: nameTube(specimen), tests: testsIn(specimen) });

  if (visit.samples.length > 0) {
    return visit.samples.map(({ id, specimen, barcode, isMissing }) => ({ key: id, ...describe(specimen), barcode, isMissing }));
  }
  const specimens = [...new Set(booked.flatMap((panel) => panel.specimens))];
  const testsWithoutTube = visit.testNames.filter((test) => !booked.some(({ name, specimens: own }) => name === test && own.length > 0));
  const tubes: VisitTube[] = specimens.map((specimen) => ({ key: specimen, ...describe(specimen) }));
  // Never guessed: the wrong tube can spoil a sample.
  if (testsWithoutTube.length > 0 || tubes.length === 0) tubes.push({ key: 'not-set', specimen: 'Tube not set', name: 'Tube not set', tests: testsWithoutTube });
  return tubes;
}

export const billOf = (visit: CollectionRequest, panels: GroupedPanel[]): number =>
  panelsOf(visit, panels).reduce((sum, { price }) => sum + price, 0);

export const countOf = (count: number, word: string): string => `${count} ${word}${count === 1 ? '' : 's'}`;

/** The heading above the tubes: "Take 2 tubes", "2 tubes taken", "1 of 2 tubes at the lab". */
export function describeTubes({ status }: CollectionRequest, tubes: VisitTube[]): string {
  const all = countOf(tubes.length, 'tube');
  if (status === 'SAMPLE_COLLECTED') return `${all} taken`;
  if (status !== 'DELIVERED_TO_LAB') return `Take ${all}`;
  const missingCount = tubes.filter(({ isMissing }) => isMissing).length;
  return `${missingCount > 0 ? `${tubes.length - missingCount} of ` : ''}${all} at the lab`;
}

function describeArrival({ samples }: CollectionRequest): string {
  const missing = samples.filter(({ isMissing }) => isMissing);
  if (missing.length === 0) return 'All tubes arrived at the lab';
  return `${countOf(samples.length - missing.length, 'tube')} arrived. Missing: ${missing.map(({ specimen, barcode }) => `${nameTube(specimen).toLowerCase()} ${barcode}`).join(', ')}`;
}

/** What has happened to the visit so far, each with its time. */
export function historyOf(visit: CollectionRequest): VisitEvent[] {
  const person = personOf(visit);
  const taken = [
    `${countOf(visit.samples.length, 'sample')} taken by ${person}`,
    visit.isFastingConfirmed === false && 'The patient had eaten',
    visit.advanceAmount && `${formatCurrency(visit.advanceAmount)} advance${visit.advanceMethod ? `, ${PAYMENT_METHOD_LABELS[visit.advanceMethod]}` : ''}`,
  ];
  const events: [at: string | null | undefined, text: string][] = [
    [visit.createdAt, 'Booked'],
    [visit.assignedAt, `${person} will go`],
    [visit.leftAt, 'Left the lab'],
    [visit.collectedAt, taken.filter(Boolean).join('. ')],
    [visit.deliveredToLabAt, describeArrival(visit)],
    [visit.cancelledAt, `Cancelled: ${visit.cancellationReason}`],
  ];
  return events.flatMap(([at, text]) => (at ? [{ at: dayInIndia(at) === todayInIndia() ? formatTime(at) : formatDayMonth(at), text }] : []));
}

/** The WhatsApp message that confirms the visit to the patient. */
export const visitMessage = (visit: CollectionRequest, labName?: string): string =>
  [
    `Hello ${visit.patientName}, your home visit${labName ? ` with ${labName}` : ''} is booked for ${formatDate(visit.preferredDate)}, ${formatVisitTime(visit.timeSlot)}.`,
    visit.assignedPhlebotomistName && `${visit.assignedPhlebotomistName} will visit you.`,
    visit.isFastingRequired && 'Please do not eat for 8 hours before the visit. Water is fine.',
  ]
    .filter(Boolean)
    .join(' ');
