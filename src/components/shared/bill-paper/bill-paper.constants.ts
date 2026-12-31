export type BillPaperSize = 'A4' | 'A5' | 'ROLL';

export const PAPER_SIZE_OPTIONS: { value: BillPaperSize; label: string }[] = [
  { value: 'A4', label: 'A4' },
  { value: 'A5', label: 'A5' },
  { value: 'ROLL', label: 'Small roll' },
];

/** Bill printers in shops take a roll 80 mm wide. */
export const ROLL_WIDTH_MM = 80;

const STORAGE_KEY = 'labos-bill-paper';

/** Kept on this computer, because it depends on the printer beside it. */
export const savedPaperSize = (): BillPaperSize =>
  PAPER_SIZE_OPTIONS.find(({ value }) => value === localStorage.getItem(STORAGE_KEY))?.value ?? 'A4';
export const savePaperSize = (size: BillPaperSize) => localStorage.setItem(STORAGE_KEY, size);
