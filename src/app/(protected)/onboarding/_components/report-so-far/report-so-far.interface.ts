import type { ReportLetterheadProps } from '@/components/shared/report-letterhead';

/** Every part is optional: the report builds itself while the owner fills in the setup. */
export interface ReportSoFarProps {
  lab?: ReportLetterheadProps['lab'];
  testNames?: string[];
  signer?: { fullName: string; qualification: string; signatureUrl: string | null; councilRegistrationNumber?: string };
}
