import type { LabProfile } from '@/features/labs/labs.interface';
import type { UpdateLabDto } from '@/features/labs/update-lab/update-lab.interface';
import { withPrintDefaults } from '@/lib/stationery';
import type { ReportDesignValues } from './report-design-form.schema';

export const toFormValues = (lab: LabProfile): ReportDesignValues => ({
  tagline: lab.tagline ?? '',
  accentColor: lab.accentColor,
  footerNote: lab.footerNote ?? '',
  printSettings: withPrintDefaults(lab.printSettings),
});

export const toUpdateLabDto = ({ tagline, footerNote, ...values }: ReportDesignValues): UpdateLabDto => ({
  ...values,
  tagline: tagline || null,
  footerNote: footerNote || null,
});
