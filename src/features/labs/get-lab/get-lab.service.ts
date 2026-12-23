import { api } from '@/config/api-client';
import type { LabPrintSettings, LabProfile } from '../labs.interface';

export const DEFAULT_PRINT_SETTINGS: LabPrintSettings = {
  stationeryType: 'PLAIN',
  headerMarginMm: 48,
  footerMarginMm: 24,
};

/** GET /labs/current. Fills the two optional groups so screens never handle a missing array or print settings. */
export async function getLab(): Promise<LabProfile> {
  const lab = await api.get<LabProfile>('/labs/current');
  return {
    ...lab,
    phoneNumbers: lab.phoneNumbers ?? [],
    printSettings: lab.printSettings ?? DEFAULT_PRINT_SETTINGS,
  };
}
