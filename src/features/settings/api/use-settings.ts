'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type {
  LabProfile,
  StaffMember,
  UpdateLabDto,
  UpdateProfileDto,
  InviteStaffDto,
} from '../types';

export const LAB_PROFILE_QUERY_KEY = ['lab-profile'] as const;
export const STAFF_MEMBERS_QUERY_KEY = ['staff-members'] as const;
export const CURRENT_PROFILE_QUERY_KEY = ['current-profile'] as const;

export const DEFAULT_PRINT_SETTINGS = {
  stationeryType: 'PLAIN' as const,
  headerMarginMm: 48,
  footerMarginMm: 24,
};

export function useLabProfile() {
  return useQuery<LabProfile | null>({
    queryKey: LAB_PROFILE_QUERY_KEY,
    queryFn: async () => {
      try {
        const res = await api.get<LabProfile>('/labs/current');
        if (!res) return null;
        return {
          ...res,
          phoneNumbers: res.phoneNumbers || [],
          printSettings: res.printSettings || DEFAULT_PRINT_SETTINGS,
        };
      } catch {
        return null;
      }
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateLabProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dto: UpdateLabDto) => {
      return api.put<LabProfile>('/labs/current', dto);
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(LAB_PROFILE_QUERY_KEY, updated);
      queryClient.invalidateQueries({ queryKey: LAB_PROFILE_QUERY_KEY });
    },
  });
}

export function useStaffMembers() {
  return useQuery<StaffMember[]>({
    queryKey: STAFF_MEMBERS_QUERY_KEY,
    queryFn: async () => {
      try {
        const res = await api.get<StaffMember[]>('/labs/members');
        return Array.isArray(res) ? res : [];
      } catch (err) {
        console.warn('[useStaffMembers] Failed to fetch /labs/members:', err);
        return [];
      }
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useInviteStaffMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dto: InviteStaffDto) => {
      return api.post<StaffMember>('/labs/members', dto);
    },
    onSuccess: (newMember) => {
      queryClient.setQueryData<StaffMember[]>(STAFF_MEMBERS_QUERY_KEY, (old) =>
        old ? [...old, newMember] : [newMember],
      );
      queryClient.invalidateQueries({ queryKey: STAFF_MEMBERS_QUERY_KEY });
    },
  });
}

export function useCurrentStaffProfile() {
  return useQuery<StaffMember | null>({
    queryKey: CURRENT_PROFILE_QUERY_KEY,
    queryFn: async () => {
      try {
        const res = await api.get<StaffMember>('/labs/me');
        return res || null;
      } catch {
        return null;
      }
    },
  });
}

export function useUpdateStaffProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dto: UpdateProfileDto) => {
      return api.put<StaffMember>('/labs/me', dto);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CURRENT_PROFILE_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: STAFF_MEMBERS_QUERY_KEY });
    },
  });
}
