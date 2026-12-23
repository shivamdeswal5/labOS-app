/** PUT /labs/me body (UpdateProfileDto): the signed-in person's own details. */
export interface UpdateProfileDto {
  fullName?: string;
  signatureUrl?: string | null;
  qualification?: string | null;
  councilRegistrationNumber?: string | null;
}
