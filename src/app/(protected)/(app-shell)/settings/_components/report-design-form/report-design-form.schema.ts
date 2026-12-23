import { z } from 'zod';
import { FOOTER_MARGIN_MM, HEADER_MARGIN_MM } from '@/lib/stationery';

export const reportDesignSchema = z.object({
  tagline: z.string().trim().max(200, 'Use 200 characters or fewer'),
  accentColor: z.string().regex(/^#([0-9a-fA-F]{3}){1,2}$/, 'Choose a colour'),
  footerNote: z.string().trim().max(500, 'Use 500 characters or fewer'),
  printSettings: z.object({
    stationeryType: z.enum(['PLAIN', 'PREPRINTED_HEADER', 'PREPRINTED_HEADER_AND_FOOTER']),
    headerMarginMm: z.number().min(HEADER_MARGIN_MM.min).max(HEADER_MARGIN_MM.max),
    footerMarginMm: z.number().min(FOOTER_MARGIN_MM.min).max(FOOTER_MARGIN_MM.max),
  }),
});

export type ReportDesignValues = z.infer<typeof reportDesignSchema>;
