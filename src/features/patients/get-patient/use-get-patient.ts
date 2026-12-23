'use client';

import { useQuery } from '@tanstack/react-query';
import { patientsQueryKeys } from '../patients.query-keys';
import { getPatient } from './get-patient.service';

export function useGetPatient(patientId: string | null | undefined) {
  return useQuery({
    queryKey: patientsQueryKeys.detail(patientId ?? ''),
    queryFn: () => getPatient(patientId!),
    enabled: Boolean(patientId),
    staleTime: 60 * 1000,
  });
}
