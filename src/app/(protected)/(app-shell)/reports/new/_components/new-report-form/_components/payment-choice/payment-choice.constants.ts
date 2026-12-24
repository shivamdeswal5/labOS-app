export const PAYMENT_MODES = [
  { value: 'LATER', label: 'After report' },
  { value: 'ADVANCE', label: 'Advance' },
  { value: 'FULL', label: 'All now' },
] as const;

export const PAYMENT_METHODS = [
  { value: 'CASH', label: 'Cash' },
  { value: 'UPI', label: 'UPI' },
  { value: 'CARD', label: 'Card' },
] as const;
