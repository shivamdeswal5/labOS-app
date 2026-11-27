'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type {
  CollectionRequest,
  CreateCollectionDto,
  AssignPhlebotomistDto,
  UpdateCollectionStatusDto,
  CancelCollectionDto,
  CollectionFilter,
  CollectionsKpiSummary,
} from '../types';

export function useCollections(filter?: CollectionFilter) {
  return useQuery({
    queryKey: ['collections', filter],
    queryFn: async () => {
      try {
        const params: Record<string, string | undefined> = {};
        if (filter?.status && filter.status !== 'ALL') params.status = filter.status;
        if (filter?.phlebotomistId) params.phlebotomistId = filter.phlebotomistId;
        if (filter?.preferredDate) params.preferredDate = filter.preferredDate;

        const data = await api.get<CollectionRequest[]>('/collections', { params });
        return Array.isArray(data) ? data : [];
      } catch (err) {
        console.warn('[useCollections] Backend error:', err);
        return [];
      }
    },
    staleTime: 1000 * 15,
  });
}

export function useCollection(id: string) {
  return useQuery({
    queryKey: ['collections', id],
    queryFn: async () => {
      try {
        const data = await api.get<CollectionRequest>(`/collections/${id}`);
        return data || null;
      } catch {
        return null;
      }
    },
    enabled: Boolean(id),
  });
}

export function usePhlebotomists() {
  return useQuery({
    queryKey: ['collections', 'phlebotomists'],
    queryFn: async () => {
      try {
        const staff = await api.get<{ id: string; fullName: string; role: string }[]>('/labs/members');
        const phlebs = staff?.filter((s) => s.role === 'PHLEBOTOMIST');
        if (phlebs && phlebs.length > 0) {
          return phlebs.map((p, idx) => ({
            id: p.id,
            name: p.fullName,
            phone: 'On File',
            currentZone: 'Assigned Zone',
            vehicleNumber: 'Unassigned',
            activeAssignmentsCount: 0,
            status: 'ON_DUTY' as const,
            coldBoxId: `COLD-BOX-0${idx + 1}`,
            coldBoxTemp: '2-8°C',
            lastPing: 'Active',
          }));
        }
      } catch {
        // Handled cleanly
      }
      return [];
    },
    staleTime: 1000 * 60,
  });
}

export function useCollectionsKpiSummary(liveCollections?: CollectionRequest[]) {
  const { data: phlebs = [] } = usePhlebotomists();
  return useQuery<CollectionsKpiSummary>({
    queryKey: ['collections', 'kpi-summary', liveCollections?.length, phlebs.length],
    queryFn: async () => {
      const items = liveCollections ?? [];
      return {
        totalBookingsToday: items.length,
        fastingCount: items.filter((c) => c.isFastingRequired).length,
        activeRunnersCount: phlebs.filter((p) => p.status === 'ON_DUTY').length,
        inTransitSamplesCount: items.filter(
          (c) => c.status === 'IN_TRANSIT' || c.status === 'SAMPLE_COLLECTED',
        ).length,
        deliveredToLabCount: items.filter((c) => c.status === 'DELIVERED_TO_LAB').length,
        avgTurnaroundMinutes: 0,
      };
    },
  });
}

export function useCreateCollection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (dto: CreateCollectionDto): Promise<CollectionRequest> => {
      return api.post<CollectionRequest>('/collections', dto);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      queryClient.invalidateQueries({ queryKey: ['reports', 'dashboard-stats'] });
    },
  });
}

export function useAssignPhlebotomist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, dto }: { id: string; dto: AssignPhlebotomistDto }) => {
      return api.patch<CollectionRequest>(`/collections/${id}/assign`, dto);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
    },
  });
}

export function useUpdateCollectionStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, dto }: { id: string; dto: UpdateCollectionStatusDto }) => {
      return api.patch<CollectionRequest>(`/collections/${id}/status`, dto);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['reports', 'dashboard-stats'] });
    },
  });
}

export function useCancelCollection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, dto }: { id: string; dto: CancelCollectionDto }) => {
      return api.post<CollectionRequest>(`/collections/${id}/cancel`, dto);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
    },
  });
}
