import type { ReactNode } from 'react';
import type { FieldValues } from 'react-hook-form';
import type { FormFieldProps } from '../form-field-layout/form-field-layout.interface';

export interface CheckboxFieldProps<TValues extends FieldValues> extends Omit<FormFieldProps<TValues>, 'required'> {
  /** Secondary line under the label. */
  description?: ReactNode;
  disabled?: boolean;
}
