import type { LabPrintSettings, StationeryType } from '@/features/labs/labs.interface';

/** The papers a lab can print on. */
export const STATIONERY_OPTIONS: { value: StationeryType; label: string; description: string }[] = [
  { value: 'PLAIN', label: 'Plain paper', description: 'Pathiq prints your lab name, address and footer.' },
  { value: 'PREPRINTED_HEADER', label: 'Letterhead', description: 'Your name is already on top of the paper. Pathiq leaves that part empty.' },
  {
    value: 'PREPRINTED_HEADER_AND_FOOTER',
    label: 'Letterhead with footer',
    description: 'Top and bottom are already printed. Pathiq leaves both empty.',
  },
];

export const HEADER_MARGIN_MM = { min: 10, max: 80 };
export const FOOTER_MARGIN_MM = { min: 10, max: 60 };

const DEFAULT_PRINT_SETTINGS: LabPrintSettings = { stationeryType: 'PLAIN', headerMarginMm: 48, footerMarginMm: 24 };

export const withPrintDefaults = (settings: Partial<LabPrintSettings> | null | undefined): LabPrintSettings => ({
  ...DEFAULT_PRINT_SETTINGS,
  ...settings,
});

export const hasPrintedHeader = (type: StationeryType) => type !== 'PLAIN';
export const hasPrintedFooter = (type: StationeryType) => type === 'PREPRINTED_HEADER_AND_FOOTER';
