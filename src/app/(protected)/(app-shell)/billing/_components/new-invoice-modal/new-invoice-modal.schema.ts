import { z } from 'zod';
import type { Patient } from '@/features/patients/patients.interface';

const PRICE_MESSAGE = { invalid_type_error: 'Enter a price', required_error: 'Enter a price' };

/** The bill's total before the discount. A price box that is still empty counts as zero. */
export const subtotalOf = (items: { unitPrice?: number }[]) => items.reduce((sum, item) => sum + (item.unitPrice ?? 0), 0);

export const newInvoiceSchema = z
  .object({
    patient: z.custom<Patient>().nullable(),
    items: z
      .array(
        z.object({
          description: z.string().trim().min(1, 'Enter what is billed'),
          unitPrice: z.number(PRICE_MESSAGE).min(0, 'The price cannot be negative'),
        }),
      )
      .min(1, 'Add at least one test'),
    discount: z.number().min(0, 'The discount cannot be negative').optional(),
    paymentMode: z.enum(['PAID', 'PAY_LATER']),
    paymentMethod: z.enum(['UPI', 'CASH', 'CARD', 'NET_BANKING', 'OTHER']),
    notes: z.string().trim().max(500, 'Notes cannot be longer than 500 characters'),
  })
  .superRefine((values, context) => {
    if (!values.patient) context.addIssue({ code: 'custom', path: ['patient'], message: 'Choose the patient' });
    if ((values.discount ?? 0) > subtotalOf(values.items)) {
      context.addIssue({ code: 'custom', path: ['discount'], message: 'The discount is more than the bill' });
    }
  });

export type NewInvoiceValues = z.infer<typeof newInvoiceSchema>;
