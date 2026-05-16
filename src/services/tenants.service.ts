// src/services/tenants.service.ts
import apiClient from '@/lib/axios';

export interface TenantMember {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  role: 'ADMIN' | 'OPERATOR' | 'VIEWER';
  isActive: boolean;
  createdAt: string;
  invitedAt: string | null;
  invitedById: string | null;
}

export interface TenantInfo {
  id: string;
  name: string;
  slug: string;
  nit: string | null;
  logoUrl: string | null;
  planTier: string;
  isActive: boolean;
  createdAt: string;
  _count: { users: number; operations: number };
}

export async function getMembers(): Promise<{ members: TenantMember[]; total: number }> {
  const res = await apiClient.get('/tenants/members');
  return res.data;
}

export async function inviteMember(data: {
  email: string;
  fullName: string;
  role: 'ADMIN' | 'OPERATOR' | 'VIEWER';
}): Promise<{ member: TenantMember; message: string }> {
  const res = await apiClient.post('/tenants/members/invite', data);
  return res.data;
}

export async function updateMemberRole(
  memberId: string,
  role: 'ADMIN' | 'OPERATOR' | 'VIEWER',
): Promise<TenantMember> {
  const res = await apiClient.patch(`/tenants/members/${memberId}/role`, { role });
  return res.data;
}

export async function deactivateMember(memberId: string): Promise<{ message: string }> {
  const res = await apiClient.patch(`/tenants/members/${memberId}/deactivate`);
  return res.data;
}

export async function reactivateMember(memberId: string): Promise<{ message: string }> {
  const res = await apiClient.patch(`/tenants/members/${memberId}/reactivate`);
  return res.data;
}

export async function removeMember(memberId: string): Promise<{ message: string }> {
  const res = await apiClient.delete(`/tenants/members/${memberId}`);
  return res.data;
}

export async function getTenantInfo(): Promise<TenantInfo> {
  const res = await apiClient.get('/tenants/info');
  return res.data;
}

export async function updateTenantInfo(data: {
  name?: string;
  nit?: string;
  logoUrl?: string;
}): Promise<TenantInfo> {
  const res = await apiClient.patch('/tenants/info', data);
  return res.data;
}
