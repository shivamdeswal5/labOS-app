'use client';

import { useQuery } from '@tanstack/react-query';
import { billingQueryKeys } from '../billing.query-keys';
import { getCashBook } from './get-cash-book.service';

export const useGetCashBook = () => useQuery({ queryKey: billingQueryKeys.cashBook(), queryFn: getCashBook });
