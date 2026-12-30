import { expect, it } from 'vitest';
import { specimenLinesSchema, splitLines } from './specimen-lines';

it('takes one tube per line and leaves out empty lines', () => {
  expect(splitLines(' Fasting: grey top \n\nAfter a meal: grey top\n')).toEqual(['Fasting: grey top', 'After a meal: grey top']);
});

it('refuses more or longer lines than the backend takes', () => {
  expect(specimenLinesSchema.safeParse('Serum\n'.repeat(10)).success).toBe(true);
  expect(specimenLinesSchema.safeParse('Serum\n'.repeat(11)).success).toBe(false);
  expect(specimenLinesSchema.safeParse('x'.repeat(201)).success).toBe(false);
});
