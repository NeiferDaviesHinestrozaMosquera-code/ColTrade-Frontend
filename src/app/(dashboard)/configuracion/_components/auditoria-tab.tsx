'use client';
import { useAuthLogs } from '@/hooks/use-profile';
import { LoadingCard } from './shared/loading-card';

export function AuditoriaTab() {
  const { data: logs, isLoading } = useAuthLogs();

  if (isLoading) return <LoadingCard />;

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-sm overflow-hidden">
      <div className="p-6 border-b border-[var(--border-subtle)]">
        <h3 className="text-lg font-bold text-[var(--text-primary)]">Logs de Sesión</h3>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Historial de los últimos intentos de inicio de sesión en tu empresa.
        </p>
      </div>
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
            <tr>
              <th className="px-6 py-4 font-semibold text-[var(--text-secondary)]">Fecha</th>
              <th className="px-6 py-4 font-semibold text-[var(--text-secondary)]">Usuario (Email)</th>
              <th className="px-6 py-4 font-semibold text-[var(--text-secondary)]">Estado</th>
              <th className="px-6 py-4 font-semibold text-[var(--text-secondary)]">IP</th>
              <th className="px-6 py-4 font-semibold text-[var(--text-secondary)]">Navegador</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {logs?.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-[var(--text-muted)]">No hay registros de sesión disponibles.</td></tr>
            ) : (
              logs?.map((log) => (
                <tr key={log.id} className="hover:bg-[var(--bg-hover)] transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-[var(--text-primary)]">{new Date(log.createdAt).toLocaleDateString('es-CO')}</div>
                    <div className="text-xs text-[var(--text-muted)] mt-0.5">{new Date(log.createdAt).toLocaleTimeString('es-CO')}</div>
                  </td>
                  <td className="px-6 py-4 text-[var(--text-secondary)] font-medium">{log.email}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${log.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                      {log.status === 'SUCCESS' ? 'Éxito' : 'Fallo'}
                    </span>
                    {log.status === 'FAILED' && log.failureReason && (<div className="text-[10px] text-red-400 mt-1">{log.failureReason}</div>)}
                  </td>
                  <td className="px-6 py-4 text-[var(--text-secondary)] font-mono text-xs">{log.ipAddress || '—'}</td>
                  <td className="px-6 py-4 text-[var(--text-secondary)] text-xs truncate max-w-[200px]" title={log.userAgent || ''}>{log.userAgent || '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
