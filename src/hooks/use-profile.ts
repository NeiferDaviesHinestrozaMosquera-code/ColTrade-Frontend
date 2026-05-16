'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { AxiosError } from 'axios';
import { getProfile, updateProfile, changePassword, getAuthLogs, resendVerificationEmail, sendPhoneOtp, verifyPhoneOtp } from '@/services/profile.service';

const PROFILE_KEY = 'auth-profile';

export function useProfile() {
  return useQuery({
    queryKey: [PROFILE_KEY],
    queryFn: getProfile,
    retry: 1,
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  const { update } = useSession();
  
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: async (data) => {
      toast.success('Perfil actualizado correctamente');
      qc.invalidateQueries({ queryKey: [PROFILE_KEY] });
      await update({ name: data.fullName });
      window.location.reload();
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      toast.error(err?.response?.data?.message || 'Error al actualizar el perfil');
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: changePassword,
    onSuccess: (data) => {
      toast.success(data.message);
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      toast.error(err?.response?.data?.message || 'Error al cambiar la contraseña');
    },
  });
}

export function useAuthLogs() {
  return useQuery({
    queryKey: ['auth-logs'],
    queryFn: getAuthLogs,
  });
}

export function useResendEmailVerification() {
  return useMutation({
    mutationFn: resendVerificationEmail,
    onSuccess: (data) => toast.success(data.message),
    onError: (err: AxiosError<{ message?: string }>) => toast.error(err.response?.data?.message || 'Error al reenviar correo'),
  });
}

export function useSendPhoneOtp() {
  return useMutation({
    mutationFn: sendPhoneOtp,
    onSuccess: (data) => toast.success(data.message),
    onError: (err: AxiosError<{ message?: string }>) => toast.error(err.response?.data?.message || 'Error al enviar SMS'),
  });
}

export function useVerifyPhoneOtp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ phone, token }: { phone: string; token: string }) => verifyPhoneOtp(phone, token),
    onSuccess: (data) => {
      toast.success(data.message);
      qc.invalidateQueries({ queryKey: [PROFILE_KEY] });
    },
    onError: (err: AxiosError<{ message?: string }>) => toast.error(err.response?.data?.message || 'Código inválido'),
  });
}
