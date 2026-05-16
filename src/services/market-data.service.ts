// src/services/market-data.service.ts
import apiClient from '@/lib/axios';
import type { TrmResponse, NandinaResult } from '@/types/market.types';

export async function getTRM(): Promise<TrmResponse> {
  const res = await apiClient.get<TrmResponse>('/market-data/trm');
  return res.data;
}

export async function getPortTraffic() {
  const res = await apiClient.get('/market-data/port-traffic');
  return res.data;
}

export async function getContainers() {
  const res = await apiClient.get('/market-data/containers');
  return res.data;
}

export async function getPortProducts() {
  const res = await apiClient.get('/market-data/port-products');
  return res.data;
}

export async function getExportsNme() {
  const res = await apiClient.get('/market-data/exports-nme');
  return res.data;
}

export async function getExportsAgro() {
  const res = await apiClient.get('/market-data/exports-agro');
  return res.data;
}

export async function getInvima() {
  const res = await apiClient.get('/market-data/invima');
  return res.data;
}

export async function classifyNandina(
  description: string,
): Promise<NandinaResult> {
  const res = await apiClient.post<NandinaResult>(
    '/nandina/classify',
    { description },
  );
  return res.data;
}

export async function getNandinaHistory() {
  const res = await apiClient.get('/nandina/history');
  return res.data;
}
