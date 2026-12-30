/** Types shared by several labs slices. Field names match labOS-service `labs` DTOs exactly. */

export type ReportLanguage = 'en' | 'hi' | 'ta' | 'te' | 'mr';

export type StaffRole = 'OWNER' | 'PATHOLOGIST' | 'TECHNICIAN' | 'PHLEBOTOMIST';

export type StationeryType = 'PLAIN' | 'PREPRINTED_HEADER' | 'PREPRINTED_HEADER_AND_FOOTER';

export interface LabPrintSettings {
  stationeryType: StationeryType;
  headerMarginMm: number;
  footerMarginMm: number;
}

export interface LabProfile {
  id: string;
  name: string;
  address: string;
  phoneNumbers: string[];
  logoUrl: string | null;
  accentColor: string;
  tagline: string | null;
  footerNote: string | null;
  reportLanguage: ReportLanguage;
  printSettings: LabPrintSettings;
}

/** A person in the lab: the backend's Profile entity. Email and online status are not part of it. */
export interface StaffMember {
  id: string;
  labId: string;
  fullName: string;
  role: StaffRole;
  qualification: string | null;
  /** Medical council registration number; required to sign reports. */
  councilRegistrationNumber: string | null;
  signatureUrl: string | null;
  /** Set when the person was removed from the lab. Their name stays on old reports. */
  removedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
