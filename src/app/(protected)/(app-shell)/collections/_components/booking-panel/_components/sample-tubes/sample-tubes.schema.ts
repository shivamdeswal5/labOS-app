import { z } from 'zod';

export const sampleTubeSchema = z.object({
  tubeType: z.enum(['EDTA', 'SERUM', 'FLUORIDE', 'HEPARIN', 'CITRATE', 'URINE', 'OTHER']),
  barcode: z.string().trim().min(1, 'Scan or type the barcode').max(100, 'The barcode is too long').toUpperCase(),
});

export type SampleTubeValues = z.infer<typeof sampleTubeSchema>;
