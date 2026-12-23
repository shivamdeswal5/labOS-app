import type { KeyboardEvent } from 'react';

/** Put on every result box, so Enter can find the next one whatever kind of input it is. */
export const RESULT_FIELD_ATTRIBUTE = 'data-result-field';

/** Enter goes to the next test, so results can be typed without the mouse. */
export function focusNextResult(event: KeyboardEvent<HTMLElement>): void {
  if (event.key !== 'Enter') return;
  const fields = [...event.currentTarget.querySelectorAll<HTMLElement>(`[${RESULT_FIELD_ATTRIBUTE}]`)];
  const position = fields.indexOf(event.target as HTMLElement);
  if (position < 0) return;

  event.preventDefault();
  const next = fields[position + 1];
  next?.focus();
  if (next instanceof HTMLInputElement) next.select();
}
