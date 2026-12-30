import { api } from '@/config/api-client';
import type { CashBook } from './get-cash-book.interface';

export const getCashBook = (): Promise<CashBook> => api.get<CashBook>('/billing/cash-book');
