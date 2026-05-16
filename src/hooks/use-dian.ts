// src/hooks/use-dian.ts
'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  dianGetStatus,
  dianStartSession,
  dianCloseSession,
  dianQuery,
} from '@/services/dian.service';
import { useAppStore } from '@/store/use-app-store';
import { toast } from 'sonner';

export const DIAN_KEY = 'dian-status';

export function useDianStatus() {
  const setDianSession = useAppStore((s) => s.setDianSession);
  return useQuery({
    queryKey: [DIAN_KEY],
    queryFn: async () => {
      const data = await dianGetStatus();
      setDianSession(data);
      return data;
    },
    refetchInterval: 30_000, // Poll every 30s to keep badge updated
    retry: false,
  });
}

export function useDianStart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (nit: string) => dianStartSession(nit),
    onSuccess: () => {
      toast.info('Navegador DIAN abierto — resuelve el CAPTCHA');
      qc.invalidateQueries({ queryKey: [DIAN_KEY] });
    },
    onError: () => toast.error('Error al iniciar sesión DIAN'),
  });
}

export function useDianClose() {
  const qc = useQueryClient();
  const setDianSession = useAppStore((s) => s.setDianSession);
  return useMutation({
    mutationFn: dianCloseSession,
    onSuccess: () => {
      setDianSession({ active: false });
      qc.invalidateQueries({ queryKey: [DIAN_KEY] });
      toast.success('Sesión DIAN cerrada');
    },
  });
}

export function useDianQuery() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (nit?: string) => dianQuery(nit),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [DIAN_KEY] });
    },
    onError: () => toast.error('Error al consultar datos DIAN'),
  });
}
