import { z } from 'zod';
import type { StructuredNormalRange } from '@/features/panels/panels.interface';
import { findAgeRangeErrors } from '@/lib/age-ranges';
import { findCriticalLimitErrors, formatReferenceRange, parseReferenceRange, withCriticalLimits } from '@/lib/reference-range';
import { ageRowSchema, toAgeRanges } from './panel-editor.age-rows';

const PRICE_MESSAGE = { invalid_type_error: 'Enter the price', required_error: 'Enter the price' };

/** "Positive, Negative" as a list. */
export const splitChoices = (text: string) =>
  text
    .split(',')
    .map((choice) => choice.trim())
    .filter(Boolean);

const parameterSchema = z
  .object({
    /** Missing on a row that is not saved yet. */
    savedId: z.string().optional(),
    name: z.string().trim().min(1, 'Enter what is measured'),
    nameLocal: z.string().nullable(),
    unit: z.string().trim(),
    inputType: z.enum(['NUMBER', 'TEXT', 'DROPDOWN', 'GRID']),
    choices: z.string(),
    method: z.string().nullable(),
    referenceText: z.string(),
    criticalLow: z.number().optional(),
    criticalHigh: z.number().optional(),
    /** Ranges by age. Empty: the one range above holds for every age. */
    ageRows: z.array(ageRowSchema).max(40, 'Use at most 40 ranges'),
    /** As last saved, for a range that cannot be written as one line of text. */
    savedRange: z.custom<StructuredNormalRange | null>(),
  })
  .superRefine((parameter, context) => {
    if (parameter.inputType === 'DROPDOWN' && splitChoices(parameter.choices).length < 2) {
      context.addIssue({ code: 'custom', path: ['choices'], message: 'Enter at least two choices' });
    }
    if (parameter.inputType === 'NUMBER' && parameter.ageRows.length > 0) {
      for (const { index, field, message } of findAgeRangeErrors(toAgeRanges(parameter.ageRows))) {
        context.addIssue({ code: 'custom', path: ['ageRows', index, field], message });
      }
      return;
    }
    const range = readRange(parameter);
    if (range === 'invalid') {
      context.addIssue({ code: 'custom', path: ['referenceText'], message: 'Write it like "4 - 10", "≤ 200" or "M: 13 - 17 / F: 12 - 15"' });
    } else if (parameter.inputType === 'NUMBER') {
      for (const [field, message] of Object.entries(findCriticalLimitErrors(range, parameter))) {
        if (message) context.addIssue({ code: 'custom', path: [field], message });
      }
    }
  });

export const panelEditorSchema = z.object({
  name: z.string().trim().min(2, 'Enter the name of the test'),
  category: z.string().min(2, 'Choose a category'),
  price: z.number(PRICE_MESSAGE).min(0, 'The price cannot be negative'),
  specimenType: z.string().trim().max(200, 'Use at most 200 characters'),
  tatMinutes: z.number().int('Enter whole minutes').min(1, 'Enter at least 1 minute').optional(),
  sections: z.array(
    z.object({
      savedId: z.string().optional(),
      name: z.string().trim().min(1, 'Enter a heading'),
      parameters: z.array(parameterSchema),
    }),
  ),
});

export type PanelEditorValues = z.infer<typeof panelEditorSchema>;
type RangeInput = Pick<
  PanelEditorValues['sections'][number]['parameters'][number],
  'inputType' | 'referenceText' | 'savedRange' | 'ageRows' | 'criticalLow' | 'criticalHigh'
>;

/** The typed range with its critical limits. Keeps the saved range when neither its text nor the kind of result was changed. */
export function readRange({ inputType, referenceText, savedRange, ageRows, criticalLow, criticalHigh }: RangeInput): StructuredNormalRange | null | 'invalid' {
  const isNumeric = inputType === 'NUMBER';
  if (isNumeric && ageRows.length > 0) return { type: 'by_age', ages: toAgeRanges(ageRows) };
  const fitsInputType = !savedRange || (savedRange.type !== 'text') === isNumeric;
  const isUnchanged = fitsInputType && referenceText === formatReferenceRange(savedRange);
  const range = isUnchanged ? savedRange : parseReferenceRange(referenceText, isNumeric);
  return range === 'invalid' || !isNumeric ? range : withCriticalLimits(range, { criticalLow, criticalHigh });
}
