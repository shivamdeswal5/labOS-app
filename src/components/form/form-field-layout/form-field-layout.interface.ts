import type { ReactNode } from 'react';
import type { Control, FieldValues, Path } from 'react-hook-form';

/** Props every form field shares. `name` is type-checked against the form's values. */
export interface FormFieldProps<TValues extends FieldValues> {
  name: Path<TValues>;
  control: Control<TValues>;
  label: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  className?: string;
}

export interface FormFieldLayoutProps {
  inputId: string;
  label: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: ReactNode;
}
