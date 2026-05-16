// src/services/dian.service.ts
import apiClient from '@/lib/axios';
import type { DianSessionStatus } from '@/types/market.types';

export async function dianStartSession(nit: string): Promise<{ jobId: string }> {
  const res = await apiClient.post('/dian-scraper/start-session', { nit });
  return res.data;
}

export async function dianGetStatus(): Promise<DianSessionStatus> {
  const res = await apiClient.get<DianSessionStatus>('/dian-scraper/status');
  return res.data;
}

export async function dianQuery(nit?: string): Promise<DianSessionStatus> {
  const res = await apiClient.post<DianSessionStatus>('/dian-scraper/query', {
    nit,
  });
  return res.data;
}

export async function dianCloseSession(): Promise<void> {
  await apiClient.post('/dian-scraper/close-session');
}
