// src/hooks/use-trm.ts
'use client';
import { useQuery } from '@tanstack/react-query';
import { getTRM } from '@/services/market-data.service';

export const TRM_KEY = 'trm';

import { useSession } from 'next-auth/react';

export function useTRM() {
  const { status } = useSession();
  return useQuery({
    queryKey: [TRM_KEY],
    queryFn: getTRM,
    staleTime: 1000 * 60 * 60, // 1 hour
    enabled: status === 'authenticated',
  });
}
