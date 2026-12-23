import type { SelectHTMLAttributes } from 'react';
import type { FieldValues } from 'react-hook-form';
import type { FormFieldProps } from '../form-field-layout/form-field-layout.interface';

export interface SelectOption {
  value: string;
  label: string;
}

type NativeSelectProps = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  'name' | 'value' | 'defaultValue' | 'onChange' | 'onBlur' | 'required' | 'className' | 'children'
>;

export interface SelectFieldProps<TValues extends FieldValues> extends FormFieldProps<TValues>, NativeSelectProps {
  options: readonly SelectOption[];
  /** Shown as an empty first option; choosing it stores an empty string. */
  placeholder?: string;
  selectClassName?: string;
}
