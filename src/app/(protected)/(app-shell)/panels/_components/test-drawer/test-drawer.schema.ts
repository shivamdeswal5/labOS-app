import { z } from 'zod';
import { specimenLinesSchema, splitLines } from '../specimen-lines';

const amount = (message: string) => z.number({ invalid_type_error: message, required_error: message }).min(0, 'The amount cannot be negative');
const plain = (text: string) => text.toLowerCase().replace(/\s/g, '');

/** `takenNames`: the lab's other tests. Two tests with one name are mixed up at the counter. */
export const testSchema = ({ takenNames, isNew }: { takenNames: string[]; isNew: boolean }) =>
  z.object({
    name: z
      .string()
      .trim()
      .min(2, 'Type the name of the test')
      .max(100, 'The name is too long')
      .refine((name) => !takenNames.some((taken) => plain(taken) === plain(name)), 'You already have a test with this name'),
    code: z
      .string()
      .trim()
      .toUpperCase()
      .max(20, 'Use at most 20 characters')
      .regex(/^[A-Z0-9-]*$/, 'Use only letters, numbers and dashes, for example BIO-09'),
    category: z.string().min(2, 'Choose the department'),
    price: amount('Type the price'),
    cost: amount('Type the cost').optional(),
    specimens: specimenLinesSchema.refine((text) => splitLines(text).length > 0, 'Type the sample'),
    tatMinutes: z.number().int('Type whole minutes').min(1, 'Type at least 1 minute').optional(),
    needsFasting: z.boolean(),
    /** A test without a result cannot be reported, so a new one starts with one. */
    firstResult: z.string().trim().refine((name) => !isNew || name !== '', 'Type what is measured'),
  });

export type TestValues = z.infer<ReturnType<typeof testSchema>>;
