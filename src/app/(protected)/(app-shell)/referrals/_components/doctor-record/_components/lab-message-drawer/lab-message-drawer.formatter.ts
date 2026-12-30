import type { LabProfile } from '@/features/labs/labs.interface';

/** What a lab can truthfully offer a doctor. No commission: see the decision log. */
export const OFFERS = {
  ON_TIME: { label: 'Reports on time', sentence: 'We tell you when each report is due, and phone you at once if a result is critical.' },
  HOME_VISITS: { label: 'Home visits', sentence: 'We visit patients at home to take samples.' },
  CLEAR_REPORTS: { label: 'Clear reports', sentence: 'Results outside normal are shown first, with the patient’s earlier results.' },
} as const;

export type Offer = keyof typeof OFFERS;
export const OFFER_KEYS = Object.keys(OFFERS) as Offer[];

export function toLabMessage(doctorName: string, chosen: Offer[], lab: Pick<LabProfile, 'name' | 'phoneNumbers'> | undefined): string {
  const phone = lab?.phoneNumbers[0];
  return [
    `Hello ${doctorName}, this is ${lab?.name ?? 'your lab'}.`,
    ...OFFER_KEYS.filter((offer) => chosen.includes(offer)).map((offer) => OFFERS[offer].sentence),
    'Your patients are welcome.',
    phone && `You can reach us on ${phone}.`,
  ]
    .filter(Boolean)
    .join(' ');
}
