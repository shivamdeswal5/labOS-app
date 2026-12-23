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
    className: cn('h-8 text-xs', isOutOfRange && 'border-destructive text-destructive font-bold'),
  };

  return (
    <div
      className={cn(
        'grid grid-cols-12 gap-2 items-center px-2.5 py-1.5 rounded-lg border border-transparent hover:bg-muted/30',
        isOutOfRange && 'bg-destructive/5 border-destructive/30 hover:bg-destructive/5',
        isPanic && 'bg-destructive/15 border-destructive',
      )}
    >
      <div className="col-span-5 sm:col-span-4 min-w-0 pr-1 flex items-center gap-1.5 text-xs">
        <span title={parameter.name} className={cn('truncate font-medium', isOutOfRange && 'font-bold text-destructive')}>
          {parameter.name}
        </span>
        {isOutOfRange && (
          <span
            className={cn(
              'font-mono text-[9px] font-extrabold uppercase px-1 rounded shrink-0',
              isPanic ? 'bg-destructive text-white' : 'bg-destructive/15 text-destructive',
            )}
          >
            {badgeLabel}
          </span>
        )}
        {notCheckedReason && (
          <span title={notCheckedReason} className="text-[10px] text-amber-700 dark:text-amber-400 shrink-0">
            Not checked
          </span>
        )}
      </div>
      <div className="col-span-4">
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
          <Input {...inputProps} type="text" placeholder="-" onChange={(event) => onChange(event.target.value)} />
        )}
      </div>
      <div className="col-span-1 sm:col-span-2 text-center text-xs font-mono text-muted-foreground truncate">{parameter.unit || '-'}</div>
      <div className="col-span-2 text-right text-xs font-mono text-muted-foreground truncate" title={formattedRange}>
        {formattedRange}
      </div>
    </div>
  );
}
