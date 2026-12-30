import type { KeyboardEvent } from 'react';

/** Put around every result, so the next one can be found whatever is inside it: a box, a list or buttons. */
export const RESULT_FIELD_ATTRIBUTE = 'data-result-field';
const FIELD = `[${RESULT_FIELD_ATTRIBUTE}]`;

export const resultFieldId = (parameterId: string): string => `result-${parameterId}`;

function openField(field: HTMLElement | null | undefined): void {
  if (!field) return;
  field.scrollIntoView({ block: 'nearest' });
  const control = field.querySelector<HTMLElement>('input, select, [aria-pressed="true"]') ?? field.querySelector('button');
  control?.focus({ preventScroll: true });
  if (control instanceof HTMLInputElement) control.select();
}

export const goToResult = (parameterId: string): void => openField(document.getElementById(resultFieldId(parameterId)));

/** Enter goes to the next test, so results can be typed without the mouse. On a choice it chooses first. */
export function focusNextResult(event: KeyboardEvent<HTMLElement>): void {
  if (event.key !== 'Enter' || event.ctrlKey || event.metaKey || !(event.target instanceof HTMLElement)) return;
  const fields = [...event.currentTarget.querySelectorAll<HTMLElement>(FIELD)];
  const position = fields.indexOf(event.target.closest<HTMLElement>(FIELD) as HTMLElement);
  if (position < 0) return;

  event.preventDefault();
  if (event.target instanceof HTMLButtonElement && event.target.ariaPressed !== 'true') event.target.click();
  openField(fields[position + 1]);
}
