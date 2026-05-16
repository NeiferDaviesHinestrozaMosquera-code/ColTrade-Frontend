'use client';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/store/use-app-store';
import { useSession } from 'next-auth/react';
import { useRealtimeNotifications } from '@/hooks/use-notifications';
import type { Notification } from '@/services/notifications.service';

type FilterType = 'ALL' | 'INFO' | 'WARNING' | 'ALERT' | 'SYSTEM';
type FilterRead = 'ALL' | 'UNREAD' | 'READ';

export default function NotificacionesPage() {
  const { data: session } = useSession();
  const tenantId = (session?.user as any)?.tenantId;

  const notifications = useAppStore((s) => s.notifications);
  const fetchNotifications = useAppStore((s) => s.fetchNotifications);
  const markAllRead = useAppStore((s) => s.markAllRead);
  const markOneRead = useAppStore((s) => s.markOneRead);
  const clearRead = useAppStore((s) => s.clearRead);
  const loading = useAppStore((s) => s.notificationsLoading);
  const unreadCount = useAppStore((s) => s.unreadCount);

  const [filterType, setFilterType] = useState<FilterType>('ALL');
  const [filterRead, setFilterRead] = useState<FilterRead>('ALL');

  // Realtime
  useRealtimeNotifications(tenantId);

  // Fetch on mount
  useEffect(() => {
    if (tenantId) fetchNotifications();
  }, [tenantId, fetchNotifications]);

  // Filtered list
  const filtered = notifications.filter((n) => {
    if (filterType !== 'ALL' && n.type !== filterType) return false;
    if (filterRead === 'UNREAD' && n.isRead) return false;
    if (filterRead === 'READ' && !n.isRead) return false;
    return true;
  });

  const count = unreadCount();

  const typeIcon: Record<string, string> = {
    INFO: 'ℹ️',
    WARNING: '⚠️',
    ALERT: '🚨',
    SYSTEM: '⚙️',
  };

  const typeBg: Record<string, string> = {
    INFO: 'bg-blue-500/10 border-blue-500/20',
    WARNING: 'bg-amber-500/10 border-amber-500/20',
    ALERT: 'bg-red-500/10 border-red-500/20',
    SYSTEM: 'bg-purple-500/10 border-purple-500/20',
  };

  const typeLabel: Record<string, string> = {
    INFO: 'Información',
    WARNING: 'Advertencia',
    ALERT: 'Alerta',
    SYSTEM: 'Sistema',
  };

  const typeTextColor: Record<string, string> = {
    INFO: 'text-blue-400',
    WARNING: 'text-amber-400',
    ALERT: 'text-red-400',
    SYSTEM: 'text-purple-400',
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('es-CO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            🔔 Centro de Notificaciones
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {count > 0
              ? `${count} notificación${count > 1 ? 'es' : ''} sin leer`
              : 'Todas las notificaciones leídas'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {count > 0 && (
            <button
              onClick={() => markAllRead()}
              className="px-4 py-2 bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white rounded-lg text-xs font-medium transition-colors flex items-center gap-2"
            >
              <CheckAllIcon />
              Marcar todo leído
            </button>
          )}
          {notifications.some((n) => n.isRead) && (
            <button
              onClick={() => clearRead()}
              className="px-4 py-2 bg-[var(--bg-card)] border border-[var(--border-default)] hover:border-red-500/50 text-[var(--text-secondary)] hover:text-red-400 rounded-lg text-xs font-medium transition-colors flex items-center gap-2"
            >
              <TrashIcon />
              Limpiar leídas
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 bg-[var(--bg-card)] p-4 rounded-xl border border-[var(--border-subtle)]">
        {/* Type filter */}
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as FilterType)}
          className="px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)]"
        >
          <option value="ALL">Todos los tipos</option>
          <option value="INFO">ℹ️ Información</option>
          <option value="WARNING">⚠️ Advertencia</option>
          <option value="ALERT">🚨 Alerta</option>
          <option value="SYSTEM">⚙️ Sistema</option>
        </select>

        {/* Read filter */}
        <select
          value={filterRead}
          onChange={(e) => setFilterRead(e.target.value as FilterRead)}
          className="px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)]"
        >
          <option value="ALL">Todas</option>
          <option value="UNREAD">Sin leer</option>
          <option value="READ">Leídas</option>
        </select>

        {(filterType !== 'ALL' || filterRead !== 'ALL') && (
          <button
            onClick={() => { setFilterType('ALL'); setFilterRead('ALL'); }}
            className="text-xs text-[var(--text-muted)] hover:text-white transition-colors ml-auto"
          >
            ✕ Limpiar filtros
          </button>
        )}

        <span className="text-xs text-[var(--text-muted)] ml-auto">
          {filtered.length} resultado{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(['INFO', 'WARNING', 'ALERT', 'SYSTEM'] as const).map((type) => {
          const typeCount = notifications.filter((n) => n.type === type).length;
          const unread = notifications.filter((n) => n.type === type && !n.isRead).length;
          return (
            <button
              key={type}
              onClick={() => setFilterType(filterType === type ? 'ALL' : type)}
              className={`
                p-4 rounded-xl border transition-all duration-200
                ${filterType === type
                  ? `${typeBg[type]} border-opacity-100 scale-[1.02]`
                  : 'bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[var(--border-default)]'}
              `}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xl">{typeIcon[type]}</span>
                {unread > 0 && (
                  <span className="w-5 h-5 bg-[var(--brand-500)] rounded-full text-[10px] text-white flex items-center justify-center font-bold">
                    {unread}
                  </span>
                )}
              </div>
              <div className={`text-xs font-semibold ${typeTextColor[type]}`}>
                {typeLabel[type]}
              </div>
              <div className="text-lg font-bold text-[var(--text-primary)] mt-0.5">
                {typeCount}
              </div>
            </button>
          );
        })}
      </div>

      {/* Notification list */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="divide-y divide-[var(--border-subtle)]">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="px-5 py-4 flex items-start gap-3">
                <div className="w-8 h-8 bg-[var(--bg-hover)] rounded-lg animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-[var(--bg-hover)] rounded animate-pulse w-1/3" />
                  <div className="h-3 bg-[var(--bg-hover)] rounded animate-pulse w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="text-4xl mb-3">🔕</div>
            <div className="text-sm text-[var(--text-muted)]">
              No se encontraron notificaciones con los filtros actuales.
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {filtered.map((n) => (
              <div
                key={n.id}
                onClick={() => !n.isRead && markOneRead(n.id)}
                className={`
                  px-5 py-4 flex items-start gap-4 hover:bg-[var(--bg-hover)] transition-colors cursor-pointer
                  ${!n.isRead ? 'bg-[var(--brand-500)]/[0.03]' : ''}
                `}
              >
                {/* Icon */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border ${typeBg[n.type]}`}>
                  <span className="text-lg">{typeIcon[n.type]}</span>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3 mb-0.5">
                    <span className={`text-sm font-semibold truncate ${!n.isRead ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>
                      {n.title}
                    </span>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${typeBg[n.type]} ${typeTextColor[n.type]}`}>
                        {typeLabel[n.type]}
                      </span>
                      {!n.isRead && (
                        <div className="w-2.5 h-2.5 rounded-full bg-[var(--brand-500)] animate-pulse" />
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] line-clamp-2 mb-1">
                    {n.message}
                  </p>
                  <span className="text-[10px] text-[var(--text-muted)]">
                    {formatDate(n.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Icons ─────────────────────────────────────────────────────── */
function CheckAllIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 11 12 14 22 4" />
      <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
    </svg>
  );
}
