'use client';

import { useQuery } from '@tanstack/react-query';
import { billingQueryKeys } from '../billing.query-keys';
import { getDaySummary } from './get-day-summary.service';

export const useGetDaySummary = () => useQuery({ queryKey: billingQueryKeys.daySummary(), queryFn: getDaySummary });
