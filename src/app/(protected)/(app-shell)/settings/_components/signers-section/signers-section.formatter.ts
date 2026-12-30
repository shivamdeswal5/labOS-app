import type { StaffMember } from '@/features/labs/labs.interface';

/** Whose job allows signing, and who is still in the lab. */
export const signersOf = (members: StaffMember[]): StaffMember[] =>
  members.filter(({ role, removedAt }) => !removedAt && (role === 'OWNER' || role === 'PATHOLOGIST'));

/** The backend lets someone sign once the registration number is there. The signature picture is only printed. */
export function describeSigner({ councilRegistrationNumber, signatureUrl }: StaffMember): { text: string; isReady: boolean } {
  if (!councilRegistrationNumber) return { text: 'Cannot sign yet. Add the registration number.', isReady: false };
  return signatureUrl ? { text: 'Can sign reports', isReady: true } : { text: 'Can sign reports, but has no signature picture yet', isReady: false };
}

export const describeQualification = ({ qualification, councilRegistrationNumber }: StaffMember): string =>
  [qualification, councilRegistrationNumber && `registration ${councilRegistrationNumber}`].filter(Boolean).join(', ');
