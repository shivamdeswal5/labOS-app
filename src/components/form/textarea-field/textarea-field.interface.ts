import type { TextareaHTMLAttributes } from 'react';
import type { FieldValues } from 'react-hook-form';
import type { FormFieldProps } from '../form-field-layout/form-field-layout.interface';

type NativeTextareaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'name' | 'value' | 'defaultValue' | 'onChange' | 'onBlur' | 'required' | 'className'
>;

export interface TextareaFieldProps<TValues extends FieldValues> extends FormFieldProps<TValues>, NativeTextareaProps {
  textareaClassName?: string;
}
