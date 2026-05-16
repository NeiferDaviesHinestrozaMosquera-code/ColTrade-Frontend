// src/hooks/use-wizard.ts
'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  startWizard,
  getWizardState,
  updateWizardStep,
  completeWizard,
  getRequiredDocuments,
  getReferenceData,
} from '@/services/wizard.service';
import { toast } from 'sonner';
import { useSession } from 'next-auth/react';
import type { AxiosError } from 'axios';

const WIZARD_KEY = 'wizard';

export function useStartWizard() {
  return useMutation({
    mutationFn: startWizard,
    onError: (error: AxiosError<{ message?: string }>) => {
      toast.error(error?.response?.data?.message || 'Error al iniciar el asistente');
    },
  });
}

export function useWizardState(operationId: string | null) {
  const { status } = useSession();
  return useQuery({
    queryKey: [WIZARD_KEY, operationId],
    queryFn: () => getWizardState(operationId!),
    enabled: !!operationId && status === 'authenticated',
  });
}

export function useUpdateWizardStep() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      operationId,
      data,
    }: {
      operationId: string;
      data: Record<string, unknown>;
    }) => updateWizardStep(operationId, data),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: [WIZARD_KEY, variables.operationId] });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      toast.error(error?.response?.data?.message || 'Error al actualizar paso');
    },
  });
}

export function useCompleteWizard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (operationId: string) => completeWizard(operationId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['operations'] });
      toast.success('¡Expediente generado exitosamente!');
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      toast.error(error?.response?.data?.message || 'Error al completar el asistente');
    },
  });
}

export function useRequiredDocuments(type: 'IMPORT' | 'EXPORT') {
  const { status } = useSession();
  return useQuery({
    queryKey: [WIZARD_KEY, 'documents', type],
    queryFn: () => getRequiredDocuments(type),
    enabled: status === 'authenticated',
    staleTime: Infinity, // Static data
  });
}

export function useReferenceData() {
  const { status } = useSession();
  return useQuery({
    queryKey: [WIZARD_KEY, 'reference'],
    queryFn: () => getReferenceData(),
    enabled: status === 'authenticated',
    staleTime: Infinity, // Static data
  });
}
