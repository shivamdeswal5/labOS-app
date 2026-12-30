import { ChoiceGroup } from '@/components/ui/choice-group';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { PanelParameter } from '@/features/reports/reports.interface';
import { cn } from '@/lib/utils';
import { areButtons, isWide, withSavedValue } from './result-input.formatter';

const TONES = { critical: 'border-destructive bg-card', outside: 'border-caution bg-caution-wash' };

interface ResultInputProps {
  parameter: PanelParameter;
  value: string;
  tone?: keyof typeof TONES;
  onChange: (value: string) => void;
}

/** A box for a number or words, buttons for a few choices, a list for many. */
export function ResultInput({ parameter, value, tone, onChange }: ResultInputProps) {
  const { name, unit, inputType } = parameter;
  const label = unit ? `${name}, ${unit}` : name;
  const options = withSavedValue(parameter.options ?? [], value);

  if (areButtons(parameter)) {
    return (
      <ChoiceGroup
        label={label}
        options={options.map((option) => ({ value: option, label: option }))}
        value={value}
        // Choosing it again takes it away: there is no other way back to "no result".
        onChange={(option) => onChange(option === value ? '' : option)}
      />
    );
  }
  if (inputType === 'DROPDOWN' && options.length > 0) {
    return (
      <Select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className={cn(tone && TONES[tone])}>
        <option value="">Select…</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </Select>
    );
  }
  return (
    <Input
      type="text"
      inputMode={isWide(parameter) ? 'text' : 'decimal'}
      enterKeyHint="next"
      autoComplete="off"
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={cn(!isWide(parameter) && 'text-xl font-semibold tracking-tight sm:text-xl', !value && 'bg-background', tone && TONES[tone])}
    />
  );
}
