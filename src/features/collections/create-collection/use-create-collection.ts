'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { keepSavedVisit } from '../collections.cache';
import { createCollection } from './create-collection.service';

export function useCreateCollection() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: createCollection, onSuccess: (visit) => keepSavedVisit(queryClient, visit) });
}
