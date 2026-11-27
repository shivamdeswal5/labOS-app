'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Patient } from '@/features/reports/types';

export const PATIENTS_QUERY_KEY = (search?: string) => ['patients', { search }] as const;

export function usePatients(search?: string) {
  return useQuery<Patient[]>({
    queryKey: PATIENTS_QUERY_KEY(search),
    queryFn: async () => {
      try {
        const queryParam = search ? `?search=${encodeURIComponent(search)}` : '';
        const data = await api.get<Patient[]>(`/patients${queryParam}`);

        if (Array.isArray(data)) {
          return data;
        }

        return [];
      } catch (err) {
        console.warn('[usePatients] Failed to fetch /patients:', err);
        return [];
      }
    },
    staleTime: 30 * 1000,
  });
}

export function usePatient(id?: string | null) {
  return useQuery<Patient | null>({
    queryKey: ['patients', id],
    queryFn: async () => {
      if (!id) return null;
      try {
        const data = await api.get<Patient>(`/patients/${id}`);
        return data || null;
      } catch {
        return null;
      }
    },
    enabled: Boolean(id),
    staleTime: 60 * 1000,
  });
}

export function useUpdatePatient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { phone?: string; name?: string; age?: string; address?: string } }) => {
      return api.patch<Patient>(`/patients/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
}
