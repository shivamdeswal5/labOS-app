'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { keepSavedVisit } from '../collections.cache';
import { assignPhlebotomist } from './assign-phlebotomist.service';

export function useAssignPhlebotomist() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: assignPhlebotomist, onSuccess: (visit) => keepSavedVisit(queryClient, visit) });
}
