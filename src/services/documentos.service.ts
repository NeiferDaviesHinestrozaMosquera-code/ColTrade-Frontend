// src/services/documentos.service.ts
import apiClient from '@/lib/axios';
import { getSession } from 'next-auth/react';

export interface RepositoryFile {
  id: string;
  tenantId: string;
  uploadedById: string;
  originalName: string;
  storagePath: string;
  mimeType: string;
  originalSize: number;
  compressedSize: number;
  compressionType: 'webp' | 'gzip' | 'none';
  category: string | null;
  description: string | null;
  tags: string[];
  operationId: string | null;
  compressionRatio: number;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentosListResponse {
  data: RepositoryFile[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface DocumentosStats {
  totalFiles: number;
  totalOriginalSize: number;
  totalCompressedSize: number;
  totalSaved: number;
  averageCompressionRatio: number;
  byCompressionType: Record<string, number>;
  byCategory: Record<string, number>;
}

export interface DocumentosFilters {
  category?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export async function getDocumentos(
  filters: DocumentosFilters = {},
): Promise<DocumentosListResponse> {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== '' && v !== undefined),
  );
  const res = await apiClient.get<DocumentosListResponse>('/documentos', {
    params,
  });
  return res.data;
}

export async function getDocumentoById(
  id: string,
): Promise<RepositoryFile> {
  const res = await apiClient.get<RepositoryFile>(`/documentos/${id}`);
  return res.data;
}

export async function getDocumentoDownloadUrl(
  id: string,
): Promise<{ signedUrl: string; originalName: string }> {
  const res = await apiClient.get(`/documentos/${id}/download`);
  return res.data;
}

export async function getDocumentosStats(): Promise<DocumentosStats> {
  const res = await apiClient.get<DocumentosStats>('/documentos/stats');
  return res.data;
}

export async function uploadDocumento(
  file: File,
  options?: {
    category?: string;
    description?: string;
    tags?: string;
    operationId?: string;
  },
  onProgress?: (percent: number) => void,
): Promise<RepositoryFile> {
  const formData = new FormData();
  formData.append('file', file);

  if (options?.category) formData.append('category', options.category);
  if (options?.description) formData.append('description', options.description);
  if (options?.tags) formData.append('tags', options.tags);
  if (options?.operationId) formData.append('operationId', options.operationId);

  // Get the session token for authorization
  const session = await getSession();

  const res = await apiClient.post<RepositoryFile>(
    '/documentos/upload',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...(session?.accessToken
          ? { Authorization: `Bearer ${session.accessToken}` }
          : {}),
      },
      onUploadProgress: (e) => {
        if (e.total && onProgress) {
          onProgress(Math.round((e.loaded * 100) / e.total));
        }
      },
    },
  );
  return res.data;
}

export async function updateDocumento(
  id: string,
  data: { category?: string; description?: string; tags?: string[] },
): Promise<RepositoryFile> {
  const res = await apiClient.patch<RepositoryFile>(`/documentos/${id}`, data);
  return res.data;
}

export async function deleteDocumento(
  id: string,
): Promise<{ message: string }> {
  const res = await apiClient.delete(`/documentos/${id}`);
  return res.data;
}
