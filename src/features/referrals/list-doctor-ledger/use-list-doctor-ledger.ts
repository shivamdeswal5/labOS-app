'use client';

import { useQuery } from '@tanstack/react-query';
import { referralsQueryKeys } from '../referrals.query-keys';
import { listDoctorLedger } from './list-doctor-ledger.service';

/** Asks only once a doctor is chosen. */
export const useListDoctorLedger = (doctorId: string | undefined) =>
  useQuery({
    queryKey: referralsQueryKeys.doctorLedger(doctorId),
    queryFn: () => listDoctorLedger(doctorId!),
    enabled: Boolean(doctorId),
    staleTime: 15 * 1000,
  });
