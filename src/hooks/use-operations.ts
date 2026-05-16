// src/hooks/use-operations.ts
'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getOperations,
  createOperation,
  addDocumentToOperation,
  extractAiData,
} from '@/services/operations.service';
import type { CreateOperationDto, OperationFilters } from '@/types/operation.types';
import { toast } from 'sonner';

export const OPERATIONS_KEY = 'operations';

import { useSession } from 'next-auth/react';
import type { AxiosError } from 'axios';

export function useOperations(filters: OperationFilters = {}) {
  const { status } = useSession();
  return useQuery({
    queryKey: [OPERATIONS_KEY, filters],
    queryFn: () => getOperations(filters),
    enabled: status === 'authenticated',
  });
}

export function useCreateOperation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateOperationDto) => createOperation(dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [OPERATIONS_KEY] });
      toast.success('Operación creada exitosamente');
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      toast.error(
        error?.response?.data?.message || 'Error al crear la operación',
      );
    },
  });
}

export function useExtractAiData() {
  return useMutation({
    mutationFn: ({ documentPath, fileType }: { documentPath: string, fileType: string }) => extractAiData(documentPath, fileType),
  });
}

export function useAddDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ operationId, doc }: { operationId: string, doc: { name: string, fileUrl: string, fileType: string, sizeBytes: number } }) => addDocumentToOperation(operationId, doc),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [OPERATIONS_KEY] });
    }
  });
}
