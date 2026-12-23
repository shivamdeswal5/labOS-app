import type { PatientSmartSummary } from '@/features/reports/get-patient-smart-summary/get-patient-smart-summary.interface';
import type { SharedReport } from '@/features/reports/reports.interface';
import { printedPanelsOf } from '@/lib/printed-parameter';
import { evaluateNormalRange } from '@/lib/range-checker';
import type { ExplainedResult } from './smart-summary.interface';

const toKey = (name: string) => name.trim().toLowerCase();

/** Every printed result, taken from the signed report. */
function printedResultsOf(report: SharedReport): Omit<ExplainedResult, 'explanation' | 'tip'>[] {
  const valueOf = new Map(report.values.map((value) => [value.parameterId, value]));
  return printedPanelsOf(report)
    .flatMap(({ sections }) => sections ?? [])
    .flatMap(({ parameters }) => parameters ?? [])
    .flatMap(({ id, name, unit, normalRange }) => {
      const result = valueOf.get(id);
      if (!result?.value) return [];
      const isNormal = evaluateNormalRange(normalRange, result.value, report.patient?.sex).status === 'NORMAL';
      const status = result.isOutOfRange ? 'OUT_OF_RANGE' : isNormal ? 'IN_RANGE' : 'NOT_COMPARED';
      return [{ id, name, value: result.value, unit: unit ?? null, status } as const];
    });
}

/**
 * The AI only explains. Numbers, units, statuses and counts always come from the signed report, because the AI
 * can copy them wrongly; an explanation of something that is not on the report is left out.
 */
export function explainResults(report: SharedReport, summary: PatientSmartSummary) {
  const printed = printedResultsOf(report);
  const explanations = new Map(summary.highlightedParameters.map((parameter) => [toKey(parameter.parameterName), parameter]));
  const explained: ExplainedResult[] = printed.flatMap((result) => {
    const parameter = explanations.get(toKey(result.name));
    if (!parameter) return [];
    return [
      {
        ...result,
        explanation: { en: parameter.explanationEn, hi: parameter.explanationHi },
        tip: { en: parameter.lifestyleTipEn, hi: parameter.lifestyleTipHi },
      },
    ];
  });

  return {
    explained,
    testedCount: printed.length,
    inRangeCount: printed.filter(({ status }) => status === 'IN_RANGE').length,
    outOfRangeCount: printed.filter(({ status }) => status === 'OUT_OF_RANGE').length,
  };
}
