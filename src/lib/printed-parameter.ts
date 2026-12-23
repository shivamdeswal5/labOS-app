import type { DetailedReport, PanelParameter, PrintedPanel, ReportValueItem } from '@/features/reports/reports.interface';

/** The tests as printed on this report: the signed copy if there is one, because the panels may have changed since. */
export const printedPanelsOf = ({
  signedPanels,
  reportPanels,
}: {
  signedPanels?: PrintedPanel[] | null;
  reportPanels: { panel: PrintedPanel }[];
}): PrintedPanel[] => signedPanels ?? reportPanels.map(({ panel }) => panel).filter(Boolean);

export function printedParameterOf(report: DetailedReport, value: ReportValueItem): PanelParameter | undefined {
  const parameters = printedPanelsOf(report)
    .flatMap((panel) => panel.sections ?? [])
    .flatMap((section) => section.parameters ?? []);
  return parameters.find((parameter) => parameter.id === value.parameterId) ?? value.parameter;
}
