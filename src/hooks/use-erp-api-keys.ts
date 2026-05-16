// src/hooks/use-erp-api-keys.ts
'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getApiKeys,
  createApiKey,
  revokeApiKey,
  reactivateApiKey,
  deleteApiKey,
} from '@/services/erp-api-keys.service';
import { toast } from 'sonner';

const API_KEYS_KEY = 'erp-api-keys';

export function useErpApiKeys() {
  return useQuery({
    queryKey: [API_KEYS_KEY],
    queryFn: getApiKeys,
    retry: 1,
  });
}

export function useCreateApiKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => createApiKey(name),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [API_KEYS_KEY] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Error al crear API Key');
    },
  });
}

export function useRevokeApiKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: revokeApiKey,
    onSuccess: (data) => {
      toast.success(data.message);
      qc.invalidateQueries({ queryKey: [API_KEYS_KEY] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Error al revocar API Key');
    },
  });
}

export function useReactivateApiKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: reactivateApiKey,
    onSuccess: (data) => {
      toast.success(data.message);
      qc.invalidateQueries({ queryKey: [API_KEYS_KEY] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Error al reactivar API Key');
    },
  });
}

export function useDeleteApiKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteApiKey,
    onSuccess: (data) => {
      toast.success(data.message);
      qc.invalidateQueries({ queryKey: [API_KEYS_KEY] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Error al eliminar API Key');
    },
  });
}
