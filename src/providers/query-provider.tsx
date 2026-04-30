'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useAuthStore } from '@/lib/stores/auth-store';

interface QueryProviderProps {
  children: ReactNode;
}

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 minute
        gcTime: 5 * 60 * 1000, // 5 minutes
        retry: 3,
        refetchOnWindowFocus: false,
        refetchOnMount: true,
        refetchOnReconnect: true,
      },
      mutations: {
        retry: 1,
        onError: error => {
          console.error('Mutation error:', error);
        },
      },
    },
  });
}

export function QueryProvider({ children }: QueryProviderProps) {
  const tenantId = useAuthStore(state => state.user?.tenantId ?? '');
  const [queryClient, setQueryClient] = useState(createQueryClient);
  const prevTenantRef = useRef(tenantId);

  useEffect(() => {
    if (prevTenantRef.current !== tenantId && prevTenantRef.current !== '') {
      queryClient.clear();
      setQueryClient(createQueryClient());
    }
    prevTenantRef.current = tenantId;
  }, [tenantId, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === 'development' && <ReactQueryDevtools initialIsOpen={false} buttonPosition='bottom-right' />}
    </QueryClientProvider>
  );
}
