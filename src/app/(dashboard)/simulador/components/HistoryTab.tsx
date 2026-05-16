'use client';
import { useState, useEffect } from 'react';
import { getHistory, deleteSimulation, TradeSimulationRecord } from '@/services/simulator.service';
import { formatCurrency, formatDate } from '@/lib/utils';
import { exportSimulatorHistoryToPDF } from '@/lib/pdf-export';
import { toast } from 'sonner';
import {
  Clock, Search, Filter, Trash2, ArrowDownToLine, ArrowUpFromLine,
  Ship, Plane, Truck, ChevronLeft, ChevronRight, Loader2, Download
} from 'lucide-react';

export default function HistoryTab() {
  const [records, setRecords] = useState<TradeSimulationRecord[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [directionFilter, setDirectionFilter] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await getHistory({
        page,
        limit: 10,
        direction: directionFilter || undefined,
        search: search || undefined,
      });
      setRecords(res.data);
      setTotalPages(res.pagination.totalPages);
      setTotal(res.pagination.total);
    } catch { toast.error('Error al cargar historial'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchHistory(); }, [page, directionFilter]);

  const handleSearch = () => { setPage(1); fetchHistory(); };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      await deleteSimulation(id);
      toast.success('Simulación eliminada');
      fetchHistory();
    } catch { toast.error('Error al eliminar'); }
    finally { setDeleting(null); }
  };

  const freightIcon = (mode: string) => {
    switch (mode) {
      case 'air': return <Plane className="w-3.5 h-3.5" />;
      case 'land': return <Truck className="w-3.5 h-3.5" />;
      default: return <Ship className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-[var(--text-muted)]" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="Buscar por producto..."
            className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg pl-9 pr-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
        </div>
        <div className="flex items-center gap-1 bg-[var(--bg-surface)] rounded-lg border border-[var(--border-subtle)] p-0.5">
          {[
            { val: '', label: 'Todos' },
            { val: 'IMPORT', label: 'Import' },
            { val: 'EXPORT', label: 'Export' },
          ].map(f => (
            <button key={f.val} onClick={() => { setDirectionFilter(f.val); setPage(1); }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${directionFilter === f.val ? 'bg-indigo-600 text-white' : 'text-[var(--text-secondary)] hover:text-white'}`}>
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => exportSimulatorHistoryToPDF(records)} disabled={records.length === 0}
            className="px-3 py-1.5 bg-[#1E2536] hover:bg-[#2a3352] border border-[#2D3D60] text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 disabled:opacity-50">
            <Download className="w-3.5 h-3.5" />
            Exportar a PDF
          </button>
          <span className="text-xs text-[var(--text-muted)]">{total} registros</span>
        </div>
      </div>

      {/* Records */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
        </div>
      ) : records.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Clock className="w-10 h-10 text-[var(--text-muted)] mb-3" />
          <p className="text-sm text-[var(--text-secondary)]">No hay simulaciones guardadas aún</p>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map(record => (
            <div key={record.id}
              className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 hover:border-indigo-500/30 transition-all group">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${record.direction === 'IMPORT' ? 'bg-indigo-500/15 text-indigo-400' : 'bg-emerald-500/15 text-emerald-400'}`}>
                    {record.direction === 'IMPORT' ? <ArrowDownToLine className="w-5 h-5" /> : <ArrowUpFromLine className="w-5 h-5" />}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">{record.productName}</h4>
                    <div className="flex items-center gap-2 mt-1 text-xs text-[var(--text-muted)]">
                      <span>{record.originCountry} → {record.destCountry}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">{freightIcon(record.freightMode)} {record.port}</span>
                      <span>•</span>
                      <span>{record.incoterm}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs text-[var(--text-secondary)]">FOB: {formatCurrency(record.fobValue, 'USD')}</span>
                      <span className="text-sm font-bold text-white">Total: {formatCurrency(record.totalLanded, 'USD')}</span>
                      {record.totalLandedCOP && (
                        <span className="text-xs text-[var(--text-muted)]">≈ {formatCurrency(record.totalLandedCOP, 'COP')}</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-[var(--text-muted)]">{formatDate(record.createdAt)}</span>
                  <button onClick={() => handleDelete(record.id)} disabled={deleting === record.id}
                    className="opacity-0 group-hover:opacity-100 text-[var(--text-muted)] hover:text-red-400 transition-all p-1">
                    {deleting === record.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="p-2 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-white disabled:opacity-30 transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm text-[var(--text-secondary)] px-3">{page} / {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
            className="p-2 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-white disabled:opacity-30 transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
