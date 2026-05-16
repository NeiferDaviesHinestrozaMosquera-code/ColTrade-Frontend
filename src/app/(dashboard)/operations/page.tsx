'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useOperations } from '@/hooks/use-operations';
import { formatCurrency, STATUS_LABELS, formatDate, cn } from '@/lib/utils';
import type { OperationStatus, OperationType } from '@/types/operation.types';
import { useRealtimeOperations } from '@/hooks/use-realtime';
import { useSession } from 'next-auth/react';

export default function OperationsPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const userRole = (session?.user as any)?.role;
  const isViewer = userRole === 'VIEWER';
  const [filterStatus, setFilterStatus] = useState<OperationStatus | ''>('');
  const [filterType, setFilterType] = useState<OperationType | ''>('');
  const [showNewMenu, setShowNewMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  
  // Realtime
  useRealtimeOperations(session?.user?.tenantId);

  // Data Fetching
  const { data, isLoading } = useOperations({
    status: filterStatus || undefined,
    type: filterType || undefined,
  });

  const ops = data?.data || [];
  const totalCount = data?.total || 0;

  // Close dropdown on click outside
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowNewMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Gestión de Operaciones</h2>
          <p className="text-sm text-[var(--text-secondary)]">{totalCount} operaciones en total</p>
        </div>
        
        {/* New Operation Dropdown */}
        {!isViewer && (
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowNewMenu(!showNewMenu)}
            className="px-4 py-2.5 bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Nueva Operación
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
          
          {showNewMenu && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-[var(--bg-card)] border border-[var(--border-default)] rounded-xl shadow-xl z-50 overflow-hidden animate-fade-in">
              <button
                onClick={() => { setShowNewMenu(false); router.push('/operations/import-wizard'); }}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-[var(--bg-hover)] transition-colors border-b border-[var(--border-subtle)]"
              >
                <span className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center text-lg">📥</span>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Asistente de Importación</p>
                  <p className="text-[10px] text-[var(--text-muted)]">Guía paso a paso para importar</p>
                </div>
              </button>
              <button
                onClick={() => { setShowNewMenu(false); router.push('/operations/export-wizard'); }}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-[var(--bg-hover)] transition-colors"
              >
                <span className="w-9 h-9 rounded-lg bg-purple-500/10 flex items-center justify-center text-lg">📤</span>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Asistente de Exportación</p>
                  <p className="text-[10px] text-[var(--text-muted)]">Guía paso a paso para exportar</p>
                </div>
              </button>
            </div>
          )}
        </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 bg-[var(--bg-card)] p-4 rounded-xl border border-[var(--border-subtle)]">
        <select 
          value={filterStatus} 
          onChange={(e) => setFilterStatus(e.target.value as OperationStatus | '')}
          className="px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)]"
        >
          <option value="">Todos los estados</option>
          <option value="PENDING">Pendiente</option>
          <option value="IN_TRANSIT">En Tránsito</option>
          <option value="AT_CUSTOMS">En Aduana</option>
          <option value="DELIVERED">Entregado</option>
          <option value="CANCELLED">Cancelado</option>
        </select>
        
        <select 
          value={filterType} 
          onChange={(e) => setFilterType(e.target.value as OperationType | '')}
          className="px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)]"
        >
          <option value="">Ambos tipos</option>
          <option value="IMPORT">Importaciones</option>
          <option value="EXPORT">Exportaciones</option>
        </select>

        {(filterStatus || filterType) && (
          <button 
            onClick={() => { setFilterStatus(''); setFilterType(''); }}
            className="text-xs text-[var(--text-muted)] hover:text-white transition-colors ml-auto"
          >
            ✕ Limpiar filtros
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-[var(--bg-surface)] text-[var(--text-secondary)] border-b border-[var(--border-subtle)]">
              <tr>
                <th className="px-5 py-4 font-medium">BL / ID</th>
                <th className="px-5 py-4 font-medium">Tipo</th>
                <th className="px-5 py-4 font-medium">Ruta</th>
                <th className="px-5 py-4 font-medium">Valor USD</th>
                <th className="px-5 py-4 font-medium">Estado</th>
                <th className="px-5 py-4 font-medium">Creado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td className="px-5 py-4"><div className="h-4 bg-[var(--bg-hover)] rounded animate-pulse w-24" /></td>
                    <td className="px-5 py-4"><div className="h-4 bg-[var(--bg-hover)] rounded animate-pulse w-16" /></td>
                    <td className="px-5 py-4"><div className="h-4 bg-[var(--bg-hover)] rounded animate-pulse w-32" /></td>
                    <td className="px-5 py-4"><div className="h-4 bg-[var(--bg-hover)] rounded animate-pulse w-20" /></td>
                    <td className="px-5 py-4"><div className="h-6 bg-[var(--bg-hover)] rounded-full animate-pulse w-24" /></td>
                    <td className="px-5 py-4"><div className="h-4 bg-[var(--bg-hover)] rounded animate-pulse w-24" /></td>
                  </tr>
                ))
              ) : ops.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-[var(--text-muted)]">
                    No se encontraron operaciones con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                ops.map((op) => (
                  <tr 
                    key={op.id} 
                    className="hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                    onClick={() => window.location.href = `/operations/${op.id}`}
                  >
                    <td className="px-5 py-4 font-medium text-white">{op.blNumber || op.id.split('-')[0]}</td>
                    <td className="px-5 py-4">
                      <span className={cn(
                        "px-2.5 py-1 rounded text-xs font-semibold",
                        op.type === 'IMPORT' ? "bg-blue-500/10 text-blue-400" : "bg-purple-500/10 text-purple-400"
                      )}>
                        {op.type === 'IMPORT' ? 'IMPORT' : 'EXPORT'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-[var(--text-secondary)]">
                      <span className="text-white">{op.originCountry}</span> → <span className="text-white">{op.destCountry}</span>
                    </td>
                    <td className="px-5 py-4 text-white font-medium">{formatCurrency(op.valueUsd, 'USD')}</td>
                    <td className="px-5 py-4">
                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider status-${op.status.toLowerCase()}`}>
                        {STATUS_LABELS[op.status] || op.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-[var(--text-muted)]">{formatDate(op.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
