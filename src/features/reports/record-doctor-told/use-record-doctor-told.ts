'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { referralsQueryKeys } from '@/features/referrals/referrals.query-keys';
import { reportsQueryKeys } from '../reports.query-keys';
import { recordDoctorTold } from './record-doctor-told.service';

export function useRecordDoctorTold(reportId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => recordDoctorTold(reportId),
    // Today and Doctors list whom to phone, so the lists are asked for again too.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: reportsQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: referralsQueryKeys.doctors() }),
      ]),
  });
}
