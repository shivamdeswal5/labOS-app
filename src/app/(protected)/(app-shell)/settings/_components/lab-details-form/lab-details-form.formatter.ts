import type { LabProfile } from '@/features/labs/labs.interface';
import type { UpdateLabDto } from '@/features/labs/update-lab/update-lab.interface';
import { toPhoneNumbers } from '@/lib/lab-phone-numbers';
import type { LabDetailsValues } from './lab-details-form.schema';

export const toFormValues = ({ name, address, phoneNumbers, logoUrl }: LabProfile): LabDetailsValues => ({
  name,
  address,
  phoneNumbers: phoneNumbers.join(', '),
  logoUrl,
});

export const toUpdateLabDto = ({ phoneNumbers, ...values }: LabDetailsValues): UpdateLabDto => ({
  ...values,
  phoneNumbers: toPhoneNumbers(phoneNumbers),
});
