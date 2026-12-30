import type { DetailedReport } from '@/features/reports/reports.interface';
import { printedPanelsOf } from '@/lib/printed-parameter';
import { rulesFor } from '@/lib/report-status';
import { sampledAt } from '@/lib/sampled-at';

export interface LastResults {
  sampledAt: string;
  /** The value of the last visit, by the id the test has on this report. */
  valueById: Record<string, string>;
}

const parametersOf = (report: DetailedReport) => printedPanelsOf(report).flatMap(({ sections }) => sections.flatMap(({ parameters }) => parameters));
/** Test and unit together: 90 mg/dL and 5 mmol/L are the same glucose, but must not stand side by side. */
const keyOf = ({ name, unit }: { name: string; unit?: string | null }) => `${name}|${unit ?? ''}`;

/** What the same tests gave the last time, from the latest earlier signed report that has one of them. */
export function findLastResults(report: DetailedReport, others: DetailedReport[]): LastResults | null {
  const earlier = others
    .filter((other) => other.id !== report.id && rulesFor(other).isSigned && Date.parse(sampledAt(other)) < Date.parse(sampledAt(report)))
    .sort((a, b) => Date.parse(sampledAt(b)) - Date.parse(sampledAt(a)));

  for (const other of earlier) {
    const valueByKey = new Map(
      parametersOf(other).flatMap((parameter) => {
        const value = other.values.find(({ parameterId }) => parameterId === parameter.id)?.value;
        return value ? [[keyOf(parameter), value] as const] : [];
      }),
    );
    const found = parametersOf(report).flatMap((parameter) => {
      const value = valueByKey.get(keyOf(parameter));
      return value ? [[parameter.id, value] as const] : [];
    });
    if (found.length > 0) return { sampledAt: sampledAt(other), valueById: Object.fromEntries(found) };
  }
  return null;
}
