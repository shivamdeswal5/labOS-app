'use client';

import { useQuery } from '@tanstack/react-query';
import { referralsQueryKeys } from '../referrals.query-keys';
import { listDoctors } from './list-doctors.service';

export const useListDoctors = () =>
  useQuery({ queryKey: referralsQueryKeys.doctors(), queryFn: listDoctors, staleTime: 30 * 1000 });
