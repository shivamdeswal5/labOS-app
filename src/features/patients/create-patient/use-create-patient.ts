'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { patientsQueryKeys } from '../patients.query-keys';
import { createPatient } from './create-patient.service';

export function useCreatePatient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPatient,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: patientsQueryKeys.all }),
  });
}
