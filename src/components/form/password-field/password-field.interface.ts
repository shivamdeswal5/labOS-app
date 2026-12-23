import type { FieldValues } from 'react-hook-form';
import type { TextFieldProps } from '../text-field/text-field.interface';

export type PasswordFieldProps<TValues extends FieldValues> = Omit<TextFieldProps<TValues>, 'type'>;
