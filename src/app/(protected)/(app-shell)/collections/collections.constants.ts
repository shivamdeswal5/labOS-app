import type { TubeType } from '@/features/collections/collections.interface';

export const TUBE_LABELS: Record<TubeType, string> = {
  EDTA: 'EDTA (purple)',
  SERUM: 'Serum / SST gel (yellow)',
  FLUORIDE: 'Fluoride (grey)',
  HEPARIN: 'Heparin (green)',
  CITRATE: 'Citrate (light blue)',
  URINE: 'Urine container',
  OTHER: 'Other',
};
