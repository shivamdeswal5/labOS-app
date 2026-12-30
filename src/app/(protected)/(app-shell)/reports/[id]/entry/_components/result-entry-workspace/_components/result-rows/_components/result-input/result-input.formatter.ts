import type { PanelParameter } from '@/features/reports/reports.interface';

const MOST_BUTTONS = 5;
const LONGEST_BUTTON = 16;

/** Few short choices are buttons, one tap instead of two. More become a list. */
export const areButtons = ({ inputType, options }: Pick<PanelParameter, 'inputType' | 'options'>): boolean =>
  inputType === 'DROPDOWN' && !!options?.length && options.length <= MOST_BUTTONS && options.every((option) => option.length <= LONGEST_BUTTON);

/** Words and choices need the whole row; a number does not. */
export const isWide = (parameter: Pick<PanelParameter, 'inputType' | 'options'>): boolean => parameter.inputType !== 'NUMBER';

/** Keeps a saved result visible after its choice was removed from the test. A hidden one would be signed unseen. */
export const withSavedValue = (options: string[], value: string): string[] =>
  value === '' || options.includes(value) ? options : [value, ...options];
