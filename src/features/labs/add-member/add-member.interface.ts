import type { StaffMember } from '../labs.interface';

/** Roles the owner can give a new member. There is one owner per lab. */
export type InvitableRole = 'PATHOLOGIST' | 'TECHNICIAN' | 'PHLEBOTOMIST';

/** POST /labs/members body (AddMemberDto). */
export interface AddMemberDto {
  fullName: string;
  email: string;
  role: InvitableRole;
  qualification?: string;
  councilRegistrationNumber?: string;
}

/** The new member plus the single-use link the owner shares with them. */
export interface AddMemberResult {
  member: StaffMember;
  inviteLink: string;
}
