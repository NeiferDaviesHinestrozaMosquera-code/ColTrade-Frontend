// src/store/use-app-store.ts
import { create } from 'zustand';
import type { DianSessionStatus } from '@/types/market.types';
import type { Notification } from '@/services/notifications.service';
import {
  getNotifications,
  markAllNotificationsRead as apiMarkAllRead,
  markNotificationRead as apiMarkRead,
  clearReadNotifications as apiClearRead,
} from '@/services/notifications.service';

interface AppStore {
  // Sidebar
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;

  // DIAN Session
  dianSession: DianSessionStatus;
  setDianSession: (status: DianSessionStatus) => void;

  // Notifications (backend-backed)
  notifications: Notification[];
  notificationsLoading: boolean;
  fetchNotifications: () => Promise<void>;
  markAllRead: () => Promise<void>;
  markOneRead: (id: string) => Promise<void>;
  clearRead: () => Promise<void>;
  addRealtimeNotification: (n: Notification) => void;
  unreadCount: () => number;
}

export const useAppStore = create<AppStore>((set, get) => ({
  // Sidebar
  sidebarCollapsed: false,
  toggleSidebar: () =>
    set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  // DIAN Session
  dianSession: { active: false },
  setDianSession: (status) => set({ dianSession: status }),

  // Notifications
  notifications: [],
  notificationsLoading: false,

  fetchNotifications: async () => {
    // Guard: prevent duplicate concurrent fetches
    if (get().notificationsLoading) return;
    set({ notificationsLoading: true });
    try {
      const res = await getNotifications({ limit: 50 });
      set({ notifications: res.data });
    } catch {
      // Silent failure — notifications are non-critical
    } finally {
      set({ notificationsLoading: false });
    }
  },

  markAllRead: async () => {
    // Optimistic update
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, isRead: true })),
    }));
    try {
      await apiMarkAllRead();
    } catch (err) {
      console.error('Error marking all as read:', err);
      // Revert on error
      get().fetchNotifications();
    }
  },

  markOneRead: async (id: string) => {
    // Optimistic update
    set((s) => ({
      notifications: s.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n,
      ),
    }));
    try {
      await apiMarkRead(id);
    } catch (err) {
      console.error('Error marking notification as read:', err);
      get().fetchNotifications();
    }
  },

  clearRead: async () => {
    const before = get().notifications;
    set((s) => ({
      notifications: s.notifications.filter((n) => !n.isRead),
    }));
    try {
      await apiClearRead();
    } catch (err) {
      console.error('Error clearing read notifications:', err);
      set({ notifications: before });
    }
  },

  addRealtimeNotification: (n: Notification) =>
    set((s) => ({
      notifications: [n, ...s.notifications],
    })),

  unreadCount: () => get().notifications.filter((n) => !n.isRead).length,
}));
