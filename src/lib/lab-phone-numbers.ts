import { z } from 'zod';

const hasEnoughDigits = (phone: string) => phone.replace(/\D/g, '').length >= 8;

/** A lab's numbers as typed in one box, separated by commas. Landlines are fine: they are only printed. */
export const toPhoneNumbers = (text: string): string[] =>
  text
    .split(',')
    .map((phone) => phone.trim())
    .filter(Boolean);

export const labPhoneNumbersSchema = z
  .string()
  .refine((text) => toPhoneNumbers(text).length > 0, 'Enter at least one phone number')
  .refine((text) => toPhoneNumbers(text).every(hasEnoughDigits), 'One of the numbers is too short');
