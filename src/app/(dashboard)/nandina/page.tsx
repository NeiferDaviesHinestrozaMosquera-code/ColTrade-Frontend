'use client';
import { useState, useEffect } from 'react';
import { classifyNandina, getNandinaHistory } from '@/services/market-data.service';
import { toast } from 'sonner';
import type { NandinaResult } from '@/types/market.types';

export default function NandinaPage() {
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<NandinaResult | null>(null);
  const [history, setHistory] = useState<any[]>([]);

  const fetchHistory = async () => {
    try {
      const data = await getNandinaHistory();
      setHistory(data);
    } catch (e) {
      console.error('Error fetching history', e);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleClassify = async () => {
    if (!description.trim()) {
      toast.warning('Ingresa una descripción de la mercancía');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await classifyNandina(description);
      setResult(res);
      toast.success('Clasificación completada');
      fetchHistory(); // Refresh history after new classification
    } catch {
      toast.error('Error al clasificar la mercancía. Intenta más tarde.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Clasificador Arancelario NANDINA</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Ingresa la descripción de tu mercancía para obtener el código arancelario automáticamente mediante IA.
        </p>
      </div>

      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-6 shadow-sm">
        <label className="block text-sm font-semibold text-[var(--text-primary)] mb-3">
          Descripción de la mercancía
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ej: Computadores portátiles con procesador Intel Core i7, pantalla de 15.6 pulgadas, memoria RAM de 16GB..."
          className="w-full h-32 px-4 py-3 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-xl text-[var(--text-primary)] resize-none focus:outline-none focus:border-[var(--brand-500)] focus:ring-1 focus:ring-[var(--brand-500)] transition-colors mb-4"
        />
        
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-xs text-[var(--text-muted)] flex items-center gap-2">
            💡 Cuanto más detallada sea la descripción, mayor será la precisión
          </span>
          <button
            onClick={handleClassify}
            disabled={loading || !description.trim()}
            className="w-full sm:w-auto px-6 py-2.5 bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? 'Analizando...' : '🔍 Clasificar'}
          </button>
        </div>
      </div>

      {result && (
        <div className="bg-gradient-to-r from-[var(--bg-card)] to-[var(--bg-hover)] border border-[var(--brand-500)]/30 rounded-xl p-6 shadow-lg animate-fade-in relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--brand-500)]/5 rounded-bl-full pointer-events-none" />
          
          <h3 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-4">
            Resultado de Clasificación
          </h3>
          
          <div className="text-4xl font-mono font-bold text-[var(--brand-400)] mb-2 tracking-widest">
            {result.code}
          </div>
          
          <p className="text-[var(--text-primary)] font-medium mb-6">
            {result.description}
          </p>
          
          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 h-1.5 bg-[var(--bg-input)] rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-[var(--brand-500)] to-[#10b981] rounded-full transition-all duration-1000"
                style={{ width: `${result.confidence * 100}%` }}
              />
            </div>
            <span className="text-sm font-medium text-[var(--success)]">
              {(result.confidence * 100).toFixed(1)}% Confianza
            </span>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-[var(--border-subtle)]">
            <button 
              onClick={() => { navigator.clipboard.writeText(result.code); toast.success('Código copiado'); }}
              className="px-4 py-2 bg-[var(--bg-input)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] text-sm font-medium rounded-lg border border-[var(--border-default)] transition-colors"
            >
              📋 Copiar código
            </button>
            <button 
              onClick={() => { setResult(null); setDescription(''); }}
              className="px-4 py-2 hover:bg-white/5 text-[var(--text-secondary)] text-sm font-medium rounded-lg transition-colors"
            >
              ✕ Nueva búsqueda
            </button>
          </div>
        </div>
      )}

      {/* History Table */}
      <div className="mt-10">
        <h3 className="font-semibold text-[var(--text-primary)] mb-4">Consultas Recientes</h3>
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-[var(--bg-surface)] text-[var(--text-secondary)] border-b border-[var(--border-subtle)]">
                <tr>
                  <th className="px-5 py-4 font-medium">Descripción</th>
                  <th className="px-5 py-4 font-medium">Código NANDINA</th>
                  <th className="px-5 py-4 font-medium">Confianza</th>
                  <th className="px-5 py-4 font-medium">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {history.map((h, i) => (
                  <tr key={i} className="hover:bg-[var(--bg-hover)] transition-colors">
                    <td className="px-5 py-4 text-white truncate max-w-[300px]" title={h.inputText}>{h.inputText}</td>
                    <td className="px-5 py-4">
                      <code className="text-xs font-mono text-[var(--brand-400)] bg-[var(--brand-500)]/10 px-2 py-1 rounded">
                        {h.resultCode}
                      </code>
                    </td>
                    <td className="px-5 py-4">
                      <span className="px-2 py-1 rounded text-xs font-bold bg-[#10b981]/15 text-[#34d399]">
                        {(h.confidence * 100).toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-5 py-4 text-[var(--text-muted)]">
                      {new Date(h.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
