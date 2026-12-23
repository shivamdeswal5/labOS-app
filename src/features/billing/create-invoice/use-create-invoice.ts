'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { billingQueryKeys } from '../billing.query-keys';
import { createInvoice } from './create-invoice.service';

export function useCreateInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createInvoice,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: billingQueryKeys.all }),
  });
}
