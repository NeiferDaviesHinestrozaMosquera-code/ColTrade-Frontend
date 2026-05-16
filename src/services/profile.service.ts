import apiClient from '@/lib/axios';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  phoneNumber: string | null;
  phoneVerified: boolean;
  emailVerified: boolean;
  role: string;
  tenantId: string;
}

export interface UpdateProfilePayload {
  fullName?: string;
  avatarUrl?: string;
}

export interface ChangePasswordPayload {
  currentPassword?: string;
  newPassword?: string;
}

export async function getProfile(): Promise<UserProfile> {
  const res = await apiClient.get<UserProfile>('/auth/me');
  return res.data;
}

export async function updateProfile(payload: UpdateProfilePayload): Promise<UserProfile> {
  const res = await apiClient.patch<UserProfile>('/auth/profile', payload);
  return res.data;
}

export async function changePassword(payload: ChangePasswordPayload): Promise<{ message: string }> {
  const res = await apiClient.post<{ message: string }>('/auth/change-password', payload);
  return res.data;
}

export interface AuthLog {
  id: string;
  email: string;
  status: 'SUCCESS' | 'FAILED';
  ipAddress: string | null;
  userAgent: string | null;
  failureReason: string | null;
  createdAt: string;
}

export async function getAuthLogs(): Promise<AuthLog[]> {
  const res = await apiClient.get<AuthLog[]>('/auth/logs');
  return res.data;
}

export async function resendVerificationEmail(): Promise<{ message: string }> {
  const res = await apiClient.post<{ message: string }>('/auth/verify-email/resend');
  return res.data;
}

export async function sendPhoneOtp(phone: string): Promise<{ message: string }> {
  const res = await apiClient.post<{ message: string }>('/auth/phone/send-otp', { phone });
  return res.data;
}

export async function verifyPhoneOtp(phone: string, token: string): Promise<{ message: string }> {
  const res = await apiClient.post<{ message: string }>('/auth/phone/verify', { phone, token });
  return res.data;
}
