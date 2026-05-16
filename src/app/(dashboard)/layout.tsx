// src/app/(dashboard)/layout.tsx
'use client';
import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { OnboardingTour } from '@/components/OnboardingTour';
import { useGlobalHotkeys } from '@/hooks/useHotkeys';

import { useAppStore } from '@/store/use-app-store';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { status } = useSession();
  const router = useRouter();
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);

  useGlobalHotkeys(); // Inicializar atajos de teclado globales

  // ── PROTECCIÓN CONTRA BOTÓN "ATRÁS" ──────────────────────────────────
  // Cuando el usuario cierra sesión y presiona "atrás", el navegador
  // puede mostrar la página desde su caché interno (bfcache).
  // Este efecto lo detecta y redirige inmediatamente al login.
  useEffect(() => {
    // 1. Si NextAuth reporta que no hay sesión → expulsar
    if (status === 'unauthenticated') {
      router.replace('/login');
      return;
    }

    // 2. Detectar cuando el usuario vuelve a la pestaña o usa "atrás"
    //    El evento "pageshow" se dispara incluso desde bfcache
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        // La página viene del bfcache — forzar re-validación
        router.refresh();
      }
    };

    // 3. Detectar cuando la pestaña recupera el foco (alt-tab, etc.)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && (status as string) === 'unauthenticated') {
        router.replace('/login');
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('pageshow', handlePageShow);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [status, router]);

  // Mientras se verifica la sesión, mostrar pantalla en blanco
  // (evita el "flash" de contenido protegido)
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center">
        <div className="flex items-center gap-3 text-[var(--text-muted)]">
          <div className="w-6 h-6 border-2 border-[var(--brand-500)] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium">Verificando sesión...</span>
        </div>
      </div>
    );
  }

  // Sin sesión → no renderizar nada (el useEffect ya redirige)
  if (status === 'unauthenticated') {
    return null;
  }

  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      <OnboardingTour />
      <Sidebar />
      <div className={sidebarCollapsed ? "ml-[72px] transition-all duration-300" : "ml-[240px] transition-all duration-300"}>
        <Header />
        <main className="pt-[60px] p-6 min-h-screen">
          {children}
        </main>
      </div>
    </div>
  );
}
