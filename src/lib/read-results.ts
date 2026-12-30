import type { SexEnum } from '@/features/patients/patients.interface';
import type { PanelParameter, PrintedPanel, ReportValueItem } from '@/features/reports/reports.interface';
import { printedPanelsOf } from '@/lib/printed-parameter';
import { evaluateNormalRange, type RangeEvaluationResult } from '@/lib/range-checker';
import { placeOnScale, type ResultScale } from '@/lib/result-scale';

/** One entered result with everything a screen says about it. */
export interface ReadResult extends RangeEvaluationResult {
  id: string;
  name: string;
  value: string;
  unit: string;
  scale: ResultScale | null;
}

export function readResult({ id, name, unit, normalRange }: PanelParameter, value: string, sex?: SexEnum): ReadResult {
  return { id, name, value, unit: unit ?? '', scale: placeOnScale(normalRange, value, sex), ...evaluateNormalRange(normalRange, value, sex) };
}

interface ReportWithResults {
  signedPanels?: PrintedPanel[] | null;
  reportPanels: { panel: PrintedPanel }[];
  values: Pick<ReportValueItem, 'parameterId' | 'value'>[];
  patient?: { sex?: SexEnum };
}

/** Every ordered test in the order of the report, those without a result too. */
export const readResults = (report: ReportWithResults): ReadResult[] =>
  printedPanelsOf(report)
    .flatMap(({ sections }) => sections.flatMap(({ parameters }) => parameters))
    .map((parameter) => readResult(parameter, report.values.find(({ parameterId }) => parameterId === parameter.id)?.value ?? '', report.patient?.sex));

/** The entered results, sorted by what they need. Critical ones are not counted again under `outside`. */
export function groupResults(results: ReadResult[]) {
  return {
    critical: results.filter(({ status }) => status === 'PANIC'),
    outside: results.filter(({ status, isOutOfRange }) => isOutOfRange && status !== 'PANIC'),
    normal: results.filter(({ status }) => status === 'NORMAL'),
    /** No range fits, or words instead of a number. These must never read as normal. */
    notChecked: results.filter(({ status }) => status === 'NOT_CHECKED'),
    empty: results.filter(({ status }) => status === 'EMPTY'),
  };
}
export type GroupedResults = ReturnType<typeof groupResults>;
