// src/types/operation.types.ts

export type OperationStatus =
  | 'PENDING'
  | 'IN_TRANSIT'
  | 'AT_CUSTOMS'
  | 'DELIVERED'
  | 'CANCELLED';

export type OperationType = 'IMPORT' | 'EXPORT';

export interface Operation {
  id: string;
  blNumber: string;
  type: OperationType;
  status: OperationStatus;
  originCountry: string;
  destCountry: string;
  valueUsd: number;
  weightKg?: number;
  description?: string;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

export interface OperationsResponse {
  data: Operation[];
  total: number;
  page: number;
  limit: number;
}

export interface CreateOperationDto {
  type: OperationType;
  originCountry: string;
  destCountry: string;
  valueUsd: number;
  weightKg?: number;
  description?: string;
  blNumber?: string;
}

export interface OperationFilters {
  status?: OperationStatus | '';
  type?: OperationType | '';
  page?: number;
  limit?: number;
}
