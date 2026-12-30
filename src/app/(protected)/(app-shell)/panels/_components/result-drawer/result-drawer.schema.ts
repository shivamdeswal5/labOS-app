import { z } from 'zod';
import { findAgeRangeErrors } from '@/lib/age-ranges';
import { ageRowSchema, toAgeRanges } from './range-rows';

/** "Positive, Negative" as a list. */
export const splitChoices = (text: string): string[] =>
  text
    .split(',')
    .map((choice) => choice.trim())
    .filter(Boolean);

export const resultSchema = z
  .object({
    name: z.string().trim().min(1, 'Type the name of the result').max(100, 'The name is too long'),
    unit: z.string().trim().max(30, 'The unit is too long'),
    heading: z.string().trim().min(1, 'Type a heading').max(100, 'The heading is too long'),
    inputType: z.enum(['NUMBER', 'DROPDOWN', 'TEXT', 'GRID']),
    /** For a number: one row for each group of patients. */
    ranges: z.array(ageRowSchema).max(40, 'Use at most 40 ranges'),
    choices: z.string(),
    /** For words and choices. */
    usual: z.string().trim(),
  })
  .superRefine(({ inputType, ranges, choices }, context) => {
    if (inputType === 'DROPDOWN' && splitChoices(choices).length < 2) {
      context.addIssue({ code: 'custom', path: ['choices'], message: 'Type at least two choices, with a comma between them' });
    }
    if (inputType !== 'NUMBER') return;
    for (const { index, field, message } of findAgeRangeErrors(toAgeRanges(ranges))) {
      context.addIssue({ code: 'custom', path: ['ranges', index, field], message });
    }
  });

export type ResultValues = z.infer<typeof resultSchema>;
