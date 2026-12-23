import type { ReportPanelItem } from '@/features/reports/reports.interface';

/** What to collect for a report's panels, exactly as the lab set it. Never guessed: the wrong tube can spoil a sample. */
export function describeSpecimens(reportPanels: Pick<ReportPanelItem, 'panel'>[] | undefined): string {
  const specimens = (reportPanels ?? []).map(({ panel }) => panel?.specimenType).filter(Boolean);
  return [...new Set(specimens)].join('; ') || 'Specimen not set';
}
