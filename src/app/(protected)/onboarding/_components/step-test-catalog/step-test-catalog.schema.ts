import { z } from 'zod';

const testChoiceSchema = z
  .object({ templateId: z.string(), isSelected: z.boolean(), price: z.number().min(0, 'The price cannot be negative').optional() })
  .refine(({ isSelected, price }) => !isSelected || price !== undefined, { message: 'Enter the price', path: ['price'] });

export const testCatalogSchema = z.object({ tests: z.array(testChoiceSchema) });

export type TestCatalogValues = z.infer<typeof testCatalogSchema>;
