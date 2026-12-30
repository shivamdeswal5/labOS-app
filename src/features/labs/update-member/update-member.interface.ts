import type { InvitableRole } from '../add-member/add-member.interface';

/** PATCH /labs/members/:id (owner only). Only what is given changes. */
export interface UpdateMemberRequest {
  memberId: string;
  fullName?: string;
  role?: InvitableRole;
  qualification?: string | null;
  councilRegistrationNumber?: string | null;
  /** False removes the person: they cannot sign in any more. */
  hasAccess?: boolean;
}
