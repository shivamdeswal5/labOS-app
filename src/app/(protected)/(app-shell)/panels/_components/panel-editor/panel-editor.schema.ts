import { z } from 'zod';
import type { StructuredNormalRange } from '@/features/panels/panels.interface';
import { formatReferenceRange, parseReferenceRange } from '@/lib/reference-range';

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
    /** As last saved: the editor does not show its critical limits, so they are carried over. */
    savedRange: z.custom<StructuredNormalRange | null>(),
  })
  .superRefine((parameter, context) => {
    if (parameter.inputType === 'DROPDOWN' && splitChoices(parameter.choices).length < 2) {
      context.addIssue({ code: 'custom', path: ['choices'], message: 'Enter at least two choices' });
    }
    if (readRange(parameter) === 'invalid') {
      context.addIssue({ code: 'custom', path: ['referenceText'], message: 'Write it like "4 - 10", "≤ 200" or "M: 13 - 17 / F: 12 - 15"' });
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
type RangeInput = Pick<PanelEditorValues['sections'][number]['parameters'][number], 'inputType' | 'referenceText' | 'savedRange'>;

/** The typed range, or the saved one when neither its text nor the kind of result was changed. */
export function readRange({ inputType, referenceText, savedRange }: RangeInput) {
  const isNumeric = inputType === 'NUMBER';
  const fitsInputType = !savedRange || (savedRange.type !== 'text') === isNumeric;
  if (fitsInputType && referenceText === formatReferenceRange(savedRange)) return savedRange;
  return parseReferenceRange(referenceText, isNumeric, savedRange);
}
