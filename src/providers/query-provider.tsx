'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { isTemporary } from '@/config/api-error';

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            retry: (failureCount, error) => failureCount < 1 && isTemporary(error),
            // Without internet, say so at once instead of loading for ever.
            networkMode: 'always',
            refetchOnWindowFocus: false,
          },
          mutations: {
            // A payment, signature or registration must never be sent twice. The default network mode would also keep
            // a save made without internet and send it later by itself.
            retry: false,
            networkMode: 'always',
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
