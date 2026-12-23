/** PUT /labs/members/:id/registration (owner only). */
export interface UpdateMemberRegistrationRequest {
  memberId: string;
  councilRegistrationNumber: string | null;
}
