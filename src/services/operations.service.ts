// src/services/operations.service.ts
import apiClient from '@/lib/axios';
import type {
  Operation,
  OperationsResponse,
  CreateOperationDto,
  OperationFilters,
} from '@/types/operation.types';

export async function getOperations(
  filters: OperationFilters = {},
): Promise<OperationsResponse> {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== '' && v !== undefined),
  );
  const res = await apiClient.get<OperationsResponse>('/operations', { params });
  return res.data;
}

export async function createOperation(
  dto: CreateOperationDto,
): Promise<Operation> {
  const res = await apiClient.post<Operation>('/operations', dto);
  return res.data;
}

export async function getOperationById(id: string): Promise<Operation> {
  const res = await apiClient.get<Operation>(`/operations/${id}`);
  return res.data;
}

export async function extractAiData(documentPath: string, fileType: string): Promise<Record<string, unknown>> {
  const res = await apiClient.post('/operations/ai/extract', { documentPath, fileType });
  return res.data;
}

export async function addDocumentToOperation(operationId: string, doc: { name: string, fileUrl: string, fileType: string, sizeBytes: number }): Promise<Record<string, unknown>> {
  const res = await apiClient.post(`/operations/${operationId}/documents`, doc);
  return res.data;
}
