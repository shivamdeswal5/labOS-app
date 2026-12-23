'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reportsQueryKeys } from '@/features/reports/reports.query-keys';
import { patientsQueryKeys } from '../patients.query-keys';
import type { UpdatePatientRequest } from './update-patient.interface';
import { updatePatient } from './update-patient.service';

export function useUpdatePatient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePatientRequest }) => updatePatient(id, data),
    // Reports show the patient's details too.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: patientsQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: reportsQueryKeys.all }),
      ]),
  });
}
