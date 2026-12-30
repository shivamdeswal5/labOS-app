'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { keepSavedVisit } from '../collections.cache';
import { updateCollectionStatus } from './update-collection-status.service';

export function useUpdateCollectionStatus() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: updateCollectionStatus, onSuccess: (visit) => keepSavedVisit(queryClient, visit) });
}
