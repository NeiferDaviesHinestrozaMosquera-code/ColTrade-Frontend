import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { supabaseClient as supabase } from '@/lib/supabase-client';

export function useRealtimeOperations(tenantId?: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!tenantId) return;


    
    const channel = supabase
      .channel('public:operations')
      .on(
        'postgres_changes',
        {
          event: '*', // INSERT, UPDATE, DELETE
          schema: 'public',
          table: 'operations',
          filter: `tenantId=eq.${tenantId}`, // Solo si usamos realtime filters
        },
        (payload) => {

          // Invalidar cahcé para que react-query traiga la tabla fresca
          queryClient.invalidateQueries({ queryKey: ['operations'] });
          
          if (payload.eventType === 'INSERT') {
            toast.info('Nueva operación registrada');
          } else if (payload.eventType === 'UPDATE') {
            toast.success(`Operación actualizada`);
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {

        }
      });

    return () => {
      // Limpiar suscripción cuando el componente se destruye
      supabase.removeChannel(channel);
    };
  }, [tenantId, queryClient]);
}
