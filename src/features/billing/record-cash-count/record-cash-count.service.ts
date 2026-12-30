import { api } from '@/config/api-client';
import type { CashCount } from '../get-cash-book/get-cash-book.interface';
import type { RecordCashCountRequest } from './record-cash-count.interface';

export const recordCashCount = (request: RecordCashCountRequest): Promise<CashCount> => api.post<CashCount>('/billing/cash-counts', request);
