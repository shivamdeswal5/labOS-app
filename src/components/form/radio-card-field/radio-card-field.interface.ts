import type { FieldValues } from 'react-hook-form';
import type { FormFieldProps } from '../form-field-layout/form-field-layout.interface';

export interface RadioCardOption {
  value: string;
  label: string;
  description?: string;
}

export interface RadioCardFieldProps<TValues extends FieldValues> extends Omit<FormFieldProps<TValues>, 'hint'> {
  options: readonly RadioCardOption[];
}
