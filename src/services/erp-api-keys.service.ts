// src/services/erp-api-keys.service.ts
import apiClient from '@/lib/axios';

export interface ErpApiKey {
  id: string;
  name: string;
  keyPrefix: string;
  isActive: boolean;
  createdAt: string;
  lastUsedAt: string | null;
}

export interface CreatedErpApiKey extends ErpApiKey {
  rawKey: string;
  message: string;
}

export async function getApiKeys(): Promise<{ keys: ErpApiKey[]; total: number }> {
  const res = await apiClient.get('/erp-api-keys');
  return res.data;
}

export async function createApiKey(name: string): Promise<CreatedErpApiKey> {
  const res = await apiClient.post('/erp-api-keys', { name });
  return res.data;
}

export async function revokeApiKey(id: string): Promise<{ message: string }> {
  const res = await apiClient.patch(`/erp-api-keys/${id}/revoke`);
  return res.data;
}

export async function reactivateApiKey(id: string): Promise<{ message: string }> {
  const res = await apiClient.patch(`/erp-api-keys/${id}/reactivate`);
  return res.data;
}

export async function deleteApiKey(id: string): Promise<{ message: string }> {
  const res = await apiClient.delete(`/erp-api-keys/${id}`);
  return res.data;
}
