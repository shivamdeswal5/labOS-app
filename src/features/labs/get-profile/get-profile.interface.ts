import type { StaffMember } from '../labs.interface';

/** The signed-in person's profile in their lab (GET /labs/me): the same entity as in the member list. */
export type CurrentProfile = StaffMember;
