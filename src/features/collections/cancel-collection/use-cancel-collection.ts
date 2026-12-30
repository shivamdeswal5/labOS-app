'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { keepSavedVisit } from '../collections.cache';
import { cancelCollection } from './cancel-collection.service';

export function useCancelCollection() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: cancelCollection, onSuccess: (visit) => keepSavedVisit(queryClient, visit) });
}
