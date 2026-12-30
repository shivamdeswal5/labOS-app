import { z } from 'zod';

const MAX_TUBES = 10;
const MAX_LENGTH = 200;

export const SPECIMENS_HINT = 'One line per tube. Each line prints its own sticker.';

/** The lines someone typed, without empty ones. */
export const splitLines = (text: string): string[] =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

/** What to collect, one tube per line. */
export const specimenLinesSchema = z
  .string()
  .refine((text) => splitLines(text).length <= MAX_TUBES, `Use at most ${MAX_TUBES} lines`)
  .refine((text) => splitLines(text).every((line) => line.length <= MAX_LENGTH), `Use at most ${MAX_LENGTH} characters in a line`);
