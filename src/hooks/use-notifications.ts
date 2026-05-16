import { useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useAppStore } from '@/store/use-app-store';
import { toast } from 'sonner';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'ey...',
);

/**
 * Hook que escucha inserciones en la tabla `tenant_notifications` en tiempo real.
 * Cuando llega una nueva notificación, la agrega al store y muestra un toast.
 */
export function useRealtimeNotifications(tenantId?: string) {
  const addRealtimeNotification = useAppStore((s) => s.addRealtimeNotification);

  useEffect(() => {
    if (!tenantId) return;



    const channelName = `notifs-${tenantId}-${Math.random().toString(36).substring(7)}`;
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'tenant_notifications',
          filter: `tenantId=eq.${tenantId}`,
        },
        (payload) => {

          const newNotif = payload.new as any;

          // Agregar al store local
          addRealtimeNotification({
            id: newNotif.id,
            tenantId: newNotif.tenantId,
            type: newNotif.type,
            title: newNotif.title,
            message: newNotif.message,
            isRead: newNotif.isRead ?? false,
            metadata: newNotif.metadata,
            createdAt: newNotif.createdAt,
          });

          // Toast visual
          const iconMap: Record<string, string> = {
            INFO: 'ℹ️',
            WARNING: '⚠️',
            ALERT: '🚨',
            SYSTEM: '⚙️',
          };
          const icon = iconMap[newNotif.type] || '🔔';

          toast(`${icon} ${newNotif.title}`, {
            description: newNotif.message,
            duration: 5000,
          });
        },
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {

        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [tenantId, addRealtimeNotification]);
}
