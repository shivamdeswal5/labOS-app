import type { InputHTMLAttributes } from 'react';
import type { FieldValues } from 'react-hook-form';
import type { FormFieldProps } from '../form-field-layout/form-field-layout.interface';

type NativeInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'name' | 'value' | 'defaultValue' | 'onChange' | 'onBlur' | 'type' | 'required' | 'className'
>;

/** Stores a `number`, or `undefined` while the box is empty (pair with `z.number()` in the schema). */
export interface NumberFieldProps<TValues extends FieldValues> extends FormFieldProps<TValues>, NativeInputProps {
  inputClassName?: string;
}
