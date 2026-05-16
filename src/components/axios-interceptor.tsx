'use client';
import { useSession } from 'next-auth/react';
import apiClient from '@/lib/axios';

/**
 * Este componente invisible sincroniza de manera síncrona/reactiva el token JWT 
 * del estado global de NextAuth con la configuración por defecto de Axios.
 * Se hace durante el renderizado para asegurar que esté listo antes de que los
 * useEffects de los componentes hijos (ej: Header, Notificaciones) intenten hacer fetch.
 */
export function AxiosInterceptor() {
  const { data: session } = useSession();

  // Se ejecuta de manera síncrona durante el ciclo de renderizado
  if (session?.accessToken) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${session.accessToken}`;
  } else {
    delete apiClient.defaults.headers.common['Authorization'];
  }

  return null;
}
