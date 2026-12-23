import type { LabPrintSettings, ReportLanguage } from '../labs.interface';

/** PUT /labs/current body (UpdateLabDto). Every field is optional. */
export interface UpdateLabDto {
  name?: string;
  address?: string;
  phoneNumbers?: string[];
  logoUrl?: string | null;
  accentColor?: string;
  tagline?: string | null;
  footerNote?: string | null;
  reportLanguage?: ReportLanguage;
  printSettings?: Partial<LabPrintSettings>;
}
