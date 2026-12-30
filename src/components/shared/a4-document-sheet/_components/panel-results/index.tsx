import { ResultLine, ResultVerdict } from '@/components/shared/result-line';
import type { SexEnum } from '@/features/patients/patients.interface';
import type { PanelParameter, PrintedPanel, SharedReport } from '@/features/reports/reports.interface';
import { readResult } from '@/lib/read-results';
import { cn } from '@/lib/utils';

interface PanelResultsProps {
  panel: PrintedPanel;
  values: SharedReport['values'];
  patientSex: SexEnum | undefined;
  accentColor: string;
}

/** One line per result on paper, so a blood count stays on one page. On a phone the range goes under the test. */
export function PanelResults({ panel, values, patientSex, accentColor }: PanelResultsProps) {
  const valueOf = (parameterId: string) => values.find((value) => value.parameterId === parameterId);

  return (
    <table className="w-full text-sm sm:text-xs max-sm:block border border-zinc-200 border-collapse">
      <thead className="max-sm:block">
        <tr className="text-white max-sm:block" style={{ backgroundColor: accentColor }}>
          <th colSpan={5} className="px-3.5 py-1.5 text-left max-sm:block">
            <span className="flex flex-col justify-between sm:flex-row sm:gap-3">
              <span className="font-bold uppercase">{panel.name}</span>
              {panel.specimens.length > 0 && <span className="font-normal">Sample: {panel.specimens.join('; ')}</span>}
            </span>
          </th>
        </tr>
        <tr className="bg-zinc-100 text-[10px] text-zinc-700 max-sm:hidden">
          <th className="w-[31%] px-3.5 py-1 text-left font-bold">Test</th>
          <th className="w-[19%] px-2 py-1 text-left font-bold">Result</th>
          <th className="w-[17%] px-2 py-1 text-left font-bold">Normal range</th>
          <th className="w-[17%] px-2 py-1" />
          <th className="px-3.5 py-1" />
        </tr>
      </thead>
      {panel.sections.map((section) => (
        <tbody key={section.id} className="max-sm:block">
          <tr className="break-after-avoid max-sm:block">
            <th
              colSpan={5}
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
  const read = readResult(parameter, result?.value ?? '', patientSex);
  const { isOutOfRange, status, formattedRange, value, unit } = read;

  return (
    <tr
      className={cn(
        'border-b border-zinc-100 align-middle max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:px-3.5 max-sm:py-2',
        status === 'PANIC' && 'bg-critical-wash',
      )}
    >
      <td className={cn('px-3.5 py-1.5 max-sm:p-0 print:py-1', isOutOfRange && 'font-semibold')}>
        {parameter.name}
        {result?.remarks && <span className="block text-xs font-normal text-zinc-600 sm:text-[10px]">{result.remarks}</span>}
      </td>
      <td className="px-2 py-1.5 max-sm:p-0 max-sm:text-right print:py-1">
        <span className={cn('text-sm wrap-anywhere', isOutOfRange ? 'font-bold' : 'font-semibold')}>{value || '–'}</span>
        {unit && <span className="ml-1 text-[13px] text-zinc-600 sm:text-[11px]">{unit}</span>}
      </td>
      <td className="px-2 py-1.5 print:py-1 text-[13px] text-zinc-600 max-sm:p-0 max-sm:before:content-['Normal:_'] sm:text-[11px]">{formattedRange}</td>
      <td className={cn('px-2 py-1.5 print:py-1 max-sm:order-last max-sm:col-span-2 max-sm:px-0 max-sm:pt-2 max-sm:pb-0', !isOutOfRange && 'max-sm:hidden')}>
        <ResultLine result={read} />
      </td>
      <td className="px-3.5 py-1.5 leading-tight max-sm:p-0 print:py-1">
        {value && <ResultVerdict result={read} className="max-sm:flex-col max-sm:items-end sm:text-[11px] sm:*:text-[11px]" />}
      </td>
    </tr>
  );
}
