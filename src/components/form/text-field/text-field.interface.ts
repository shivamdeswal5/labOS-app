import type { InputHTMLAttributes } from 'react';
import type { FieldValues } from 'react-hook-form';
import type { FormFieldProps } from '../form-field-layout/form-field-layout.interface';

type NativeInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'name' | 'value' | 'defaultValue' | 'onChange' | 'onBlur' | 'type' | 'required' | 'className'
>;

export interface TextFieldProps<TValues extends FieldValues> extends FormFieldProps<TValues>, NativeInputProps {
  type?: 'text' | 'email' | 'tel' | 'password' | 'url' | 'date' | 'time' | 'datetime-local';
  inputClassName?: string;
}
