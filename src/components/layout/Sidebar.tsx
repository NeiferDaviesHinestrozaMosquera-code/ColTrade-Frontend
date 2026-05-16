'use client';
// src/components/layout/Sidebar.tsx
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { useSession } from 'next-auth/react';
import { cn, getUserInitials } from '@/lib/utils';
import { useAppStore } from '@/store/use-app-store';
import { 
  ShieldAlert, 
  LayoutGrid, 
  ArrowRightLeft, 
  FolderOpen, 
  DollarSign, 
  Search, 
  Building, 
  GraduationCap, 
  Users, 
  Bell, 
  MessageSquare, 
  Settings, 
  LogOut, 
  Menu,
  FlaskConical 
} from 'lucide-react';

const NAV_ITEMS = [
  {
    group: 'Principal',
    items: [
      { label: 'Inicio', href: '/overview', icon: LayoutGrid },
      { label: 'Operaciones', href: '/operations', icon: ArrowRightLeft },
      { label: 'Documentos', href: '/documentos', icon: FolderOpen },
      { label: 'TRM', href: '/trm', icon: DollarSign },
    ],
  },
  {
    group: 'Herramientas',
    items: [
      { label: 'Calculadora Aduanera', href: '/calculator', icon: DollarSign },
      { label: 'Simulador ComEx', href: '/simulador', icon: FlaskConical },
      { label: 'Clasificador NANDINA', href: '/nandina', icon: Search },
      { label: 'Consulta DIAN', href: '/dian', icon: Building, badge: 'dian' },
      { label: 'Academia', href: '/academy', icon: GraduationCap },
    ],
  },
  {
    group: 'Gestión',
    items: [
      { label: 'Usuarios', href: '/usuarios', icon: Users },
      { label: 'Notificaciones', href: '/notificaciones', icon: Bell, badge: 'notifications' },
      { label: 'Cumplimiento (SARLAFT)', href: '/compliance', icon: ShieldAlert },
      { label: 'Soporte', href: '/soporte', icon: MessageSquare },
      { label: 'Configuración', href: '/configuracion', icon: Settings },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const dianActive = useAppStore((s) => s.dianSession.active);
  const unreadCount = useAppStore((s) => s.unreadCount);
  const notifCount = unreadCount();
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);

  return (
    <aside className={cn(
      "fixed inset-y-0 left-0 z-40 flex flex-col bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] transition-all duration-300",
      sidebarCollapsed ? "w-[72px]" : "w-[240px]"
    )}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-5">
        <Link
          href="/overview"
          className={cn(
            "flex items-center gap-3 text-white hover:opacity-80 transition-opacity",
            sidebarCollapsed && "justify-center w-full"
          )}
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--brand-500)] to-[var(--brand-700)] flex items-center justify-center text-sm font-bold shadow-lg flex-shrink-0">
            🌐
          </div>
          {!sidebarCollapsed && (
            <span className="text-[15px] font-semibold tracking-tight">
              Col<span className="text-[var(--brand-400)]">Trade</span>
            </span>
          )}
        </Link>
        {!sidebarCollapsed && (
          <button onClick={toggleSidebar} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors p-1">
            <Menu className="w-5 h-5" />
          </button>
        )}
      </div>
      {sidebarCollapsed && (
        <div className="flex justify-center pb-2">
          <button onClick={toggleSidebar} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors p-1">
            <Menu className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-1 overflow-x-hidden">
        {NAV_ITEMS.map(({ group, items }) => (
          <div key={group} className="mb-1">
            {!sidebarCollapsed ? (
              <div className="px-3 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                {group}
              </div>
            ) : (
              <div className="pt-4 pb-1 flex justify-center">
                <div className="w-4 h-[1px] bg-[var(--border-subtle)]" />
              </div>
            )}
            {items.map(({ label, href, icon: Icon, badge }) => {
              const active = pathname === href || pathname.startsWith(href + '/');
              const showDianBadge = badge === 'dian' && dianActive;
              const showNotifBadge = badge === 'notifications' && notifCount > 0;
              return (
                <Link
                  key={href}
                  href={href}
                  title={sidebarCollapsed ? label : undefined}
                  className={cn(
                    'flex items-center rounded-lg text-sm font-medium transition-all duration-150',
                    sidebarCollapsed ? 'justify-center p-2.5 mx-auto' : 'gap-3 px-3 py-2.5',
                    active
                      ? 'bg-[var(--brand-600)] text-white shadow-md'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]',
                  )}
                >
                  <Icon className={cn('w-4 h-4 flex-shrink-0', active ? 'text-white' : 'text-[var(--text-muted)]')} />
                  {!sidebarCollapsed && <span className="flex-1 truncate">{label}</span>}

                  {showDianBadge && (
                    <span className={cn("rounded-full bg-[var(--success)] animate-pulse-dot flex-shrink-0", sidebarCollapsed ? "absolute top-2 right-2 w-2 h-2" : "w-2 h-2")} />
                  )}
                  {showNotifBadge && (
                    <span className={cn(
                      "bg-[var(--brand-500)] text-[10px] text-white flex items-center justify-center font-bold flex-shrink-0",
                      sidebarCollapsed ? "absolute top-1 right-1 w-4 h-4 rounded-full text-[8px]" : "w-5 h-5 rounded-full"
                    )}>
                      {notifCount > 9 ? '9+' : notifCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer user */}
      <div className="px-3 pb-4 border-t border-[var(--border-subtle)] pt-4">
        <div className={cn("flex items-center mb-3", sidebarCollapsed ? "justify-center" : "gap-3 px-2")}>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--brand-500)] to-[var(--brand-700)] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
            {session?.user?.name ? getUserInitials(session.user.name) : 'CT'}
          </div>
          {!sidebarCollapsed && (
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                {session?.user?.name ?? 'Cargando...'}
              </div>
              <div className="text-[10px] text-[var(--text-muted)] truncate">
                {session?.user?.role ?? '—'}
              </div>
            </div>
          )}
        </div>
        <button
          title={sidebarCollapsed ? "Cerrar sesión" : undefined}
          onClick={async () => {
            if ('caches' in window) {
              const names = await caches.keys();
              await Promise.all(names.map((n) => caches.delete(n)));
            }
            window.history.replaceState(null, '', '/login');
            await signOut({ callbackUrl: '/login', redirect: true });
          }}
          className={cn(
            "flex items-center rounded-lg text-xs text-[var(--text-secondary)] hover:bg-red-500/10 hover:text-red-400 transition-colors",
            sidebarCollapsed ? "justify-center p-2 mx-auto w-10 h-10" : "w-full gap-2 px-3 py-2"
          )}
        >
          <LogOut className="w-3.5 h-3.5 flex-shrink-0" />
          {!sidebarCollapsed && "Cerrar sesión"}
        </button>
      </div>
    </aside>
  );
}
