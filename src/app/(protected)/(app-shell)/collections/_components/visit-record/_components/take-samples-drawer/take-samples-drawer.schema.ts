import { z } from 'zod';
import { formatCurrency } from '@/lib/formatters';

/** What must be true before the person leaves the patient. */
export const takeSamplesSchema = ({ isFastingRequired, bill }: { isFastingRequired: boolean; bill: number }) =>
  z
    .object({
      isIdentityChecked: z.boolean().refine(Boolean, 'Ask for the name and age first'),
      lastMeal: z.enum(['', 'LONG_AGO', 'RECENT']).refine((answer) => !isFastingRequired || answer !== '', 'Ask when they last ate'),
      tubes: z.array(z.object({ specimen: z.string(), barcode: z.string().trim().min(1, 'Type the label number').max(100, 'This is too long') })),
      advance: z.number().min(0, 'Type an amount').optional(),
      advanceMethod: z.enum(['CASH', 'UPI', 'CARD']),
    })
    .superRefine(({ tubes, advance = 0 }, context) => {
      tubes.forEach(({ barcode }, index) => {
        if (barcode && tubes.findIndex((other) => other.barcode === barcode) < index) {
          context.addIssue({ code: 'custom', path: ['tubes', index, 'barcode'], message: 'Another tube has this number' });
        }
      });
      if (advance > bill) context.addIssue({ code: 'custom', path: ['advance'], message: `The bill is only ${formatCurrency(bill)}` });
    });

export type TakeSamplesValues = z.infer<ReturnType<typeof takeSamplesSchema>>;
