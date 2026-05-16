'use client';
// src/components/providers.tsx
import { SessionProvider } from 'next-auth/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { queryClient } from '@/lib/query-client';
import { Toaster } from '@/components/ui/sonner';
import { AxiosInterceptor } from '@/components/axios-interceptor';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AxiosInterceptor />
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster richColors position="top-right" />
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </SessionProvider>
  );
}
