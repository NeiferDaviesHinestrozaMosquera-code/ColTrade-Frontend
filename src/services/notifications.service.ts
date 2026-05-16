// src/services/notifications.service.ts
import apiClient from '@/lib/axios';

export interface Notification {
  id: string;
  tenantId: string;
  type: 'INFO' | 'WARNING' | 'ALERT' | 'SYSTEM';
  title: string;
  message: string;
  isRead: boolean;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface NotificationsResponse {
  data: Notification[];
  unreadCount: number;
}

export async function getNotifications(
  opts: { unreadOnly?: boolean; limit?: number } = {},
): Promise<NotificationsResponse> {
  const params: Record<string, string> = {};
  if (opts.unreadOnly) params.unreadOnly = 'true';
  if (opts.limit) params.limit = String(opts.limit);
  try {
    const res = await apiClient.get<NotificationsResponse>('/notifications', {
      params,
      timeout: 10000, // 10s — notifications are non-critical, fail fast
    });
    return res.data;
  } catch (error) {
    throw error;
  }
}

export async function markNotificationRead(id: string): Promise<Notification> {
  const res = await apiClient.patch<Notification>(`/notifications/${id}/read`);
  return res.data;
}

export async function markAllNotificationsRead(): Promise<{ updated: number }> {
  const res = await apiClient.post<{ updated: number }>('/notifications/read-all');
  return res.data;
}

export async function deleteNotification(id: string): Promise<{ message: string }> {
  const res = await apiClient.delete<{ message: string }>(`/notifications/${id}`);
  return res.data;
}

export async function clearReadNotifications(): Promise<{ deleted: number }> {
  const res = await apiClient.delete<{ deleted: number }>('/notifications/clear-read');
  return res.data;
}
