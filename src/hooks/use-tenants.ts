// src/hooks/use-tenants.ts
'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getMembers,
  inviteMember,
  updateMemberRole,
  deactivateMember,
  reactivateMember,
  removeMember,
  getTenantInfo,
  updateTenantInfo,
} from '@/services/tenants.service';
import { toast } from 'sonner';
import type { AxiosError } from 'axios';

const MEMBERS_KEY = 'tenant-members';
const TENANT_KEY = 'tenant-info';

export function useMembers() {
  return useQuery({
    queryKey: [MEMBERS_KEY],
    queryFn: getMembers,
    retry: 1,
  });
}

export function useTenantInfo() {
  return useQuery({
    queryKey: [TENANT_KEY],
    queryFn: getTenantInfo,
    retry: 1,
  });
}

export function useInviteMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: inviteMember,
    onSuccess: (data) => {
      toast.success(data.message);
      qc.invalidateQueries({ queryKey: [MEMBERS_KEY] });
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      toast.error(err?.response?.data?.message || 'Error al invitar miembro');
    },
  });
}

export function useUpdateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ memberId, role }: { memberId: string; role: 'ADMIN' | 'OPERATOR' | 'VIEWER' }) =>
      updateMemberRole(memberId, role),
    onSuccess: (data) => {
      toast.success(`Rol actualizado a ${data.role}`);
      qc.invalidateQueries({ queryKey: [MEMBERS_KEY] });
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      toast.error(err?.response?.data?.message || 'Error al cambiar rol');
    },
  });
}

export function useDeactivateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deactivateMember,
    onSuccess: (data) => {
      toast.success(data.message);
      qc.invalidateQueries({ queryKey: [MEMBERS_KEY] });
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      toast.error(err?.response?.data?.message || 'Error al desactivar miembro');
    },
  });
}

export function useReactivateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: reactivateMember,
    onSuccess: (data) => {
      toast.success(data.message);
      qc.invalidateQueries({ queryKey: [MEMBERS_KEY] });
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      toast.error(err?.response?.data?.message || 'Error al reactivar miembro');
    },
  });
}

export function useRemoveMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: removeMember,
    onSuccess: (data) => {
      toast.success(data.message);
      qc.invalidateQueries({ queryKey: [MEMBERS_KEY] });
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      toast.error(err?.response?.data?.message || 'Error al eliminar miembro');
    },
  });
}

export function useUpdateTenant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateTenantInfo,
    onSuccess: () => {
      toast.success('Información de la empresa actualizada');
      qc.invalidateQueries({ queryKey: [TENANT_KEY] });
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      toast.error(err?.response?.data?.message || 'Error al actualizar');
    },
  });
}
