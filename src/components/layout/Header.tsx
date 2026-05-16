'use client';
// src/components/layout/Header.tsx
import { useSession } from 'next-auth/react';
import { useAppStore } from '@/store/use-app-store';
import { getUserInitials } from '@/lib/utils';
import { useState, useEffect, useRef } from 'react';
import { useRealtimeNotifications } from '@/hooks/use-notifications';
import { ReportBugModal } from './ReportBugModal';
import { Bug } from 'lucide-react';

interface HeaderProps {
  title?: string;
}

export function Header({ title }: HeaderProps) {
  const { data: session } = useSession();
  const notifications = useAppStore((s) => s.notifications);
  const markAllRead = useAppStore((s) => s.markAllRead);
  const markOneRead = useAppStore((s) => s.markOneRead);
  const clearRead = useAppStore((s) => s.clearRead);
  const fetchNotifications = useAppStore((s) => s.fetchNotifications);
  const unreadCount = useAppStore((s) => s.unreadCount);
  const [notifOpen, setNotifOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const user = session?.user;
  const tenantId = user?.tenantId || session?.tenant?.id;
  const initials = user?.name ? getUserInitials(user.name) : 'CT';
  const role = user?.role ?? '—';
  const plan = session?.tenant?.planTier ?? 'PRO';
  const count = unreadCount();

  // Realtime listener
  useRealtimeNotifications(tenantId);

  // Fetch initial notifications on mount
  useEffect(() => {
    if (tenantId) {
      fetchNotifications();
    }
  }, [tenantId, fetchNotifications]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    if (notifOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [notifOpen]);

  const typeIcon: Record<string, string> = {
    INFO: 'ℹ️',
    WARNING: '⚠️',
    ALERT: '🚨',
    SYSTEM: '⚙️',
  };

  const typeBorderColor: Record<string, string> = {
    INFO: 'border-l-blue-400',
    WARNING: 'border-l-amber-400',
    ALERT: 'border-l-red-400',
    SYSTEM: 'border-l-purple-400',
  };

  const formatTimeAgo = (dateStr: string) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'Justo ahora';
    if (diffMin < 60) return `Hace ${diffMin}m`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `Hace ${diffHours}h`;
    const diffDays = Math.floor(diffHours / 24);
    return `Hace ${diffDays}d`;
  };

  return (
    <header className="fixed top-0 right-0 left-[240px] z-30 h-[60px] flex items-center justify-between px-6 bg-[var(--bg-surface)]/80 backdrop-blur-xl border-b border-[var(--border-subtle)]">
      {/* Left: Page title */}
      <h1 className="text-[15px] font-semibold text-[var(--text-primary)] tracking-tight">
        {title}
      </h1>

      {/* Right: search + notif + user */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="flex items-center gap-2 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg px-3 py-1.5 w-48 md:w-64">
          <SearchIcon />
          <input
            type="text"
            placeholder="Buscar operación, BL..."
            className="bg-transparent text-xs text-[var(--text-secondary)] placeholder:text-[var(--text-muted)] outline-none w-full"
          />
        </div>

        {/* Report Bug */}
        <button
          onClick={() => setReportOpen(true)}
          title="Reportar Problema"
          className="w-9 h-9 flex items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-input)] hover:border-[var(--brand-500)] hover:text-[var(--brand-400)] transition-colors text-[var(--text-secondary)]"
        >
          <Bug className="w-4 h-4" />
        </button>

        {/* Notifications */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className="relative w-9 h-9 flex items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-input)] hover:border-[var(--border-strong)] transition-colors"
          >
            <BellIcon />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[var(--brand-500)] rounded-full text-[9px] text-white flex items-center justify-center font-bold animate-pulse">
                {count > 9 ? '9+' : count}
              </span>
            )}
          </button>

          {/* Notification dropdown */}
          {notifOpen && (
            <div className="absolute right-0 top-11 w-[360px] bg-[var(--bg-card)] border border-[var(--border-default)] rounded-xl shadow-2xl z-50 overflow-hidden animate-fade-in">
              {/* Header */}
              <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[var(--text-primary)]">🔔 Notificaciones</span>
                  {count > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold bg-[var(--brand-500)]/20 text-[var(--brand-400)] rounded-full">
                      {count} nueva{count > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {count > 0 && (
                    <button
                      onClick={() => markAllRead()}
                      className="text-[10px] text-[var(--brand-400)] hover:text-[var(--brand-300)] font-medium transition-colors px-2 py-1 rounded hover:bg-[var(--bg-hover)]"
                    >
                      Marcar todo leído
                    </button>
                  )}
                  {notifications.some((n) => n.isRead) && (
                    <button
                      onClick={() => clearRead()}
                      className="text-[10px] text-[var(--text-muted)] hover:text-red-400 font-medium transition-colors px-2 py-1 rounded hover:bg-[var(--bg-hover)]"
                    >
                      Limpiar
                    </button>
                  )}
                </div>
              </div>

              {/* List */}
              {notifications.length === 0 ? (
                <div className="px-6 py-10 text-center">
                  <div className="text-3xl mb-2">🔕</div>
                  <div className="text-xs text-[var(--text-muted)]">
                    Sin notificaciones recientes
                  </div>
                </div>
              ) : (
                <div className="max-h-[340px] overflow-y-auto">
                  {notifications.slice(0, 15).map((n) => (
                    <div
                      key={n.id}
                      onClick={() => !n.isRead && markOneRead(n.id)}
                      className={`
                        px-4 py-3 border-b border-[var(--border-subtle)] last:border-none 
                        hover:bg-[var(--bg-hover)] transition-colors cursor-pointer
                        border-l-2 ${typeBorderColor[n.type] || 'border-l-transparent'}
                        ${!n.isRead ? 'bg-[var(--brand-500)]/[0.03]' : ''}
                      `}
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="text-sm mt-0.5 flex-shrink-0">
                          {typeIcon[n.type] || '🔔'}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-xs font-medium truncate ${!n.isRead ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>
                              {n.title}
                            </span>
                            <span className="text-[10px] text-[var(--text-muted)] flex-shrink-0">
                              {formatTimeAgo(n.createdAt)}
                            </span>
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] mt-0.5 line-clamp-2">
                            {n.message}
                          </div>
                        </div>
                        {!n.isRead && (
                          <div className="w-2 h-2 rounded-full bg-[var(--brand-500)] flex-shrink-0 mt-1.5" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Footer */}
              {notifications.length > 0 && (
                <div className="px-4 py-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/50">
                  <a
                    href="/notificaciones"
                    className="text-[11px] text-[var(--brand-400)] hover:text-[var(--brand-300)] font-medium transition-colors flex items-center justify-center gap-1"
                  >
                    Ver todas las notificaciones →
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        {/* User */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-[var(--border-subtle)]">
          <div className="text-right hidden sm:block">
            <div className="text-xs font-semibold text-[var(--text-primary)]">{user?.name ?? 'Cargando...'}</div>
            <div className="text-[10px] text-[var(--text-muted)]">{role}</div>
          </div>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--brand-500)] to-[var(--brand-700)] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
            {initials}
          </div>
          <span className="hidden md:flex items-center px-2 py-0.5 text-[10px] font-bold rounded-full bg-gradient-to-r from-[var(--brand-500)] to-[var(--brand-700)] text-white">
            {plan}
          </span>
        </div>
      </div>

      <ReportBugModal isOpen={reportOpen} onClose={() => setReportOpen(false)} />
    </header>
  );
}

function SearchIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="text-[var(--text-muted)] flex-shrink-0">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  );
}
function BellIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[var(--text-secondary)]">
      <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
      <path d="M13.73 21a2 2 0 01-3.46 0"/>
    </svg>
  );
}
