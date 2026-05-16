// src/hooks/use-documents.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getDocumentos,
  getDocumentosStats,
  uploadDocumento,
  deleteDocumento,
  updateDocumento,
  type DocumentosFilters,
} from '@/services/documentos.service';

export function useDocumentos(filters: DocumentosFilters = {}) {
  return useQuery({
    queryKey: ['documentos', filters],
    queryFn: () => getDocumentos(filters),
  });
}

export function useDocumentosStats() {
  return useQuery({
    queryKey: ['documentos-stats'],
    queryFn: () => getDocumentosStats(),
  });
}

export function useUploadDocumento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      file,
      options,
      onProgress,
    }: {
      file: File;
      options?: {
        category?: string;
        description?: string;
        tags?: string;
        operationId?: string;
      };
      onProgress?: (percent: number) => void;
    }) => uploadDocumento(file, options, onProgress),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['documentos'] });
      qc.invalidateQueries({ queryKey: ['documentos-stats'] });
    },
  });
}

export function useDeleteDocumento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteDocumento(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['documentos'] });
      qc.invalidateQueries({ queryKey: ['documentos-stats'] });
    },
  });
}

export function useUpdateDocumento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: { category?: string; description?: string; tags?: string[] };
    }) => updateDocumento(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['documentos'] });
    },
  });
}
