import type { SexEnum } from '@/features/patients/patients.interface';
import type { PanelParameter, PrintedPanel, SharedReport } from '@/features/reports/reports.interface';
import { evaluateNormalRange } from '@/lib/range-checker';
import { cn } from '@/lib/utils';

interface PanelResultsProps {
  panel: PrintedPanel;
  values: SharedReport['values'];
  patientSex: SexEnum | undefined;
  accentColor: string;
}

/** Four columns on paper and wide screens. On a phone the range goes under the test and the unit under the result. */
export function PanelResults({ panel, values, patientSex, accentColor }: PanelResultsProps) {
  const valueOf = (parameterId: string) => values.find((value) => value.parameterId === parameterId);

  return (
    <table className="w-full text-sm sm:text-xs max-sm:block border border-zinc-200 border-collapse">
      <thead className="max-sm:block">
        <tr className="text-white max-sm:block" style={{ backgroundColor: accentColor }}>
          <th colSpan={4} className="px-3.5 py-1.5 text-left max-sm:block">
            <span className="flex flex-col justify-between sm:flex-row sm:gap-3">
              <span className="font-bold uppercase">{panel.name}</span>
              {panel.specimenType && <span className="font-normal">Sample: {panel.specimenType}</span>}
            </span>
          </th>
        </tr>
        <tr className="bg-zinc-100 text-[10px] text-zinc-700 max-sm:hidden">
          <th className="px-3.5 py-1 text-left font-bold w-5/12">Test</th>
          <th className="px-2 py-1 text-right font-bold w-3/12">Result</th>
          <th className="px-2 py-1 text-center font-bold w-2/12">Unit</th>
          <th className="px-3.5 py-1 text-right font-bold w-2/12">Normal range</th>
        </tr>
      </thead>
      {panel.sections.map((section) => (
        <tbody key={section.id} className="max-sm:block">
          <tr className="break-after-avoid max-sm:block">
            <th
              colSpan={4}
              className="px-3.5 py-1 text-left text-xs sm:text-[10px] font-bold uppercase border-y border-zinc-100 max-sm:block"
              style={{ backgroundColor: `${accentColor}12`, color: accentColor }}
            >
              {section.name}
            </th>
          </tr>
          {section.parameters.map((parameter) => (
            <ResultRow key={parameter.id} parameter={parameter} result={valueOf(parameter.id)} patientSex={patientSex} />
          ))}
        </tbody>
      ))}
    </table>
  );
}

interface ResultRowProps {
  parameter: PanelParameter;
  result: SharedReport['values'][number] | undefined;
  patientSex: SexEnum | undefined;
}

function ResultRow({ parameter, result, patientSex }: ResultRowProps) {
  const { isOutOfRange, badgeLabel, formattedRange } = evaluateNormalRange(parameter.normalRange, result?.value ?? '', patientSex);

  return (
    <tr className={cn('border-b border-zinc-100 max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:py-1', isOutOfRange && 'bg-red-50/70 max-sm:shadow-[inset_2px_0_var(--color-red-600)]')}>
      <td className={cn('px-3.5 py-1.5 border-l-2 max-sm:border-l-0 max-sm:pb-0', isOutOfRange ? 'border-l-red-600 font-semibold text-red-800' : 'border-l-transparent')}>
        {parameter.name}
        {result?.remarks && <span className="block text-xs sm:text-[10px] font-normal text-zinc-600">{result.remarks}</span>}
      </td>
      <td className="px-2 py-1.5 text-right max-sm:px-3.5 max-sm:pb-0">
        <span className={cn('text-sm', isOutOfRange ? 'font-extrabold text-red-700' : 'font-semibold')}>{result?.value || '–'}</span>
        {isOutOfRange && <span className="ml-1.5 px-1 rounded bg-red-600 text-white text-[11px] sm:text-[9px] font-bold uppercase">{badgeLabel}</span>}
      </td>
      <td className="px-2 py-1.5 text-center text-[13px] sm:text-[11px] text-zinc-600 max-sm:col-start-2 max-sm:row-start-2 max-sm:px-3.5 max-sm:pt-0 max-sm:text-right">{parameter.unit || '–'}</td>
      <td className="px-3.5 py-1.5 text-right text-[13px] sm:text-[11px] text-zinc-600 max-sm:col-start-1 max-sm:row-start-2 max-sm:pt-0 max-sm:text-left max-sm:before:content-['Normal:_']">{formattedRange}</td>
    </tr>
  );
}
