import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { SexEnum } from '@/features/patients/patients.interface';
import type { PanelParameter } from '@/features/reports/reports.interface';
import { evaluateNormalRange } from '@/lib/range-checker';
import { parseResultNumber } from '@/lib/result-number';
import { cn } from '@/lib/utils';
import { RESULT_FIELD_ATTRIBUTE } from '../../focus-next-result';

interface ParameterRowProps {
  parameter: PanelParameter;
  value: string;
  patientSex?: SexEnum;
  isDisabled: boolean;
  onChange: (value: string) => void;
}

/** Keeps a saved result visible after its choice was removed from the panel. A hidden one would be signed unseen. */
const withSavedValue = (options: string[], value: string): string[] =>
  value === '' || options.includes(value) ? options : [value, ...options];

/** One test: name, result, unit and range. Results outside the range are marked while typing. */
export function ParameterRow({ parameter, value, patientSex, isDisabled, onChange }: ParameterRowProps) {
  const { isOutOfRange, status, badgeLabel, formattedRange } = evaluateNormalRange(parameter.normalRange, value, patientSex);
  const hasNumberRange = Boolean(parameter.normalRange) && parameter.normalRange?.type !== 'text';
  const notCheckedReason =
    hasNumberRange && status === 'NOT_CHECKED'
      ? parseResultNumber(value) === null
        ? 'This is not a plain number, so it is not compared with the range.'
        : 'This test has no normal range for the age or sex of this patient.'
      : null;
  const isPanic = status === 'PANIC';
  const inputProps = {
    value,
    disabled: isDisabled,
    [RESULT_FIELD_ATTRIBUTE]: '',
    'aria-label': parameter.name,
    className: cn('sm:h-10', isOutOfRange && 'border-destructive text-destructive font-bold'),
  };

  return (
    <div
      className={cn(
        'grid grid-cols-[minmax(0,1fr)_8rem] items-center gap-x-3 rounded-lg border border-transparent px-2.5 py-2 hover:bg-muted/30 sm:grid-cols-[minmax(0,5fr)_minmax(7rem,4fr)_minmax(0,2fr)_minmax(0,3fr)] sm:py-1.5',
        isOutOfRange && 'border-destructive/30 bg-destructive/5 hover:bg-destructive/5',
        isPanic && 'border-destructive bg-destructive/15',
      )}
    >
      <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 leading-snug">
        <span className={cn('font-medium wrap-anywhere', isOutOfRange && 'font-bold text-destructive')}>{parameter.name}</span>
        {isOutOfRange && (
          <span className={cn('rounded px-1 font-extrabold uppercase', isPanic ? 'bg-destructive text-white' : 'bg-destructive/15 text-destructive')}>
            {badgeLabel}
          </span>
        )}
        {/* On a phone the unit and the range stand under the name, so they are never cut. */}
        <span className="w-full text-muted-foreground sm:hidden">{[formattedRange, parameter.unit].filter(Boolean).join(' ')}</span>
        {notCheckedReason && <span className="w-full text-caution">{notCheckedReason}</span>}
      </div>
      {parameter.inputType === 'DROPDOWN' && parameter.options?.length ? (
        <Select {...inputProps} onChange={(event) => onChange(event.target.value)}>
          <option value="">Select…</option>
          {withSavedValue(parameter.options, value).map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </Select>
      ) : (
        <Input {...inputProps} type="text" onChange={(event) => onChange(event.target.value)} />
      )}
      <span className="hidden text-muted-foreground wrap-anywhere sm:block">{parameter.unit}</span>
      <span className="hidden text-muted-foreground wrap-anywhere sm:block">{formattedRange}</span>
    </div>
  );
}
