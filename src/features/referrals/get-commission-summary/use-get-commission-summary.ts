'use client';

import { useQuery } from '@tanstack/react-query';
import { referralsQueryKeys } from '../referrals.query-keys';
import { getCommissionSummary } from './get-commission-summary.service';

export const useGetCommissionSummary = () =>
  useQuery({ queryKey: referralsQueryKeys.commissionSummary(), queryFn: getCommissionSummary, staleTime: 30 * 1000 });
