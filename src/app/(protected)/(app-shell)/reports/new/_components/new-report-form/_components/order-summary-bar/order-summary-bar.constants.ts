import { Banknote, CreditCard, QrCode } from 'lucide-react';

export const PAYMENT_MODES = [
  { value: 'PAID', label: 'Paid now' },
  { value: 'PAY_LATER', label: 'Pay later' },
] as const;

export const PAYMENT_METHODS = [
  { value: 'UPI', label: 'UPI', icon: QrCode },
  { value: 'CASH', label: 'Cash', icon: Banknote },
  { value: 'CARD', label: 'Card', icon: CreditCard },
] as const;
