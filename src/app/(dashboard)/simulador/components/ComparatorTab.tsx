'use client';
import { useState } from 'react';
import { SimulateTradeDto, SimulationResult, compareScenarios } from '@/services/simulator.service';
import { formatCurrency } from '@/lib/utils';
import { exportComparisonToPDF } from '@/lib/pdf-export';
import { Trophy, Plus, X, ArrowDownToLine, ArrowUpFromLine, Loader2, Download } from 'lucide-react';

interface Props {
  initialScenarios?: SimulateTradeDto[];
}

export default function ComparatorTab({ initialScenarios = [] }: Props) {
  const [scenarios, setScenarios] = useState<SimulateTradeDto[]>(initialScenarios);
  const [results, setResults] = useState<SimulationResult[] | null>(null);
  const [bestIndex, setBestIndex] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  const removeScenario = (i: number) => {
    setScenarios(prev => prev.filter((_, idx) => idx !== i));
    setResults(null);
  };

  const runCompare = async () => {
    if (scenarios.length < 2) return;
    setLoading(true);
    try {
      const res = await compareScenarios(scenarios);
      setResults(res.scenarios);
      setBestIndex(res.bestIndex);
    } catch { /* */ }
    finally { setLoading(false); }
  };

  if (scenarios.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-4">
          <Trophy className="w-8 h-8 text-indigo-400" />
        </div>
        <h3 className="text-lg font-bold text-white mb-2">Comparador de Escenarios</h3>
        <p className="text-sm text-[var(--text-secondary)] max-w-md">
          Agrega escenarios desde el tab &quot;Simulador&quot; usando el botón &quot;Comparar&quot; para ver un análisis lado a lado de hasta 3 escenarios.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Scenario cards */}
      <div className="flex gap-3 flex-wrap">
        {scenarios.map((s, i) => (
          <div key={i} className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium ${results && i === bestIndex ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300' : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-white'}`}>
            {s.direction === 'IMPORT' ? <ArrowDownToLine className="w-3.5 h-3.5" /> : <ArrowUpFromLine className="w-3.5 h-3.5" />}
            {s.productName || `Escenario ${i + 1}`}
            <span className="text-[var(--text-muted)]">•</span>
            <span className="text-xs text-[var(--text-muted)]">{formatCurrency(s.fobValue, 'USD')}</span>
            {results && i === bestIndex && <Trophy className="w-3.5 h-3.5 text-emerald-400" />}
            <button onClick={() => removeScenario(i)} className="ml-1 text-[var(--text-muted)] hover:text-red-400 transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        {scenarios.length < 3 && (
          <div className="px-4 py-2 rounded-lg border border-dashed border-[var(--border-subtle)] text-xs text-[var(--text-muted)] flex items-center gap-1">
            <Plus className="w-3.5 h-3.5" /> Agrega más desde Simulador
          </div>
        )}
      </div>

      {/* Compare button and Export */}
      <div className="flex gap-3">
        <button onClick={runCompare} disabled={scenarios.length < 2 || loading}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 flex items-center gap-2">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trophy className="w-4 h-4" />}
          Comparar {scenarios.length} Escenarios
        </button>
        {results && (
          <button onClick={() => exportComparisonToPDF(results)}
            className="px-6 py-2.5 bg-[#1E2536] hover:bg-[#2a3352] border border-[#2D3D60] text-white rounded-lg text-sm font-semibold transition-colors flex items-center gap-2">
            <Download className="w-4 h-4" />
            Exportar PDF
          </button>
        )}
      </div>

      {/* Results table */}
      {results && (
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)]">
                <th className="text-left px-5 py-3 text-[var(--text-muted)] text-xs font-semibold uppercase tracking-wider">Concepto</th>
                {results.map((r, i) => (
                  <th key={i} className={`text-right px-5 py-3 text-xs font-semibold uppercase tracking-wider ${i === bestIndex ? 'text-emerald-400' : 'text-[var(--text-muted)]'}`}>
                    {r.inputs.productName || `Escenario ${i + 1}`}
                    {i === bestIndex && ' 🏆'}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { label: 'Dirección', key: 'direction', isInput: true },
                { label: 'Valor FOB', key: 'fobValue' },
                { label: 'Flete', key: 'freight' },
                { label: 'Seguro', key: 'insurance' },
                { label: 'Valor CIF', key: 'cifValue', bold: true },
                { label: 'Total Impuestos', key: 'totalTaxes' },
                { label: 'Total Logística', key: 'totalLogistics' },
                { label: 'COSTO TOTAL', key: 'totalLanded', bold: true, highlight: true },
              ].map((row) => (
                <tr key={row.key} className={`border-b border-[var(--border-subtle)] ${row.highlight ? 'bg-[var(--bg-hover)]' : ''}`}>
                  <td className={`px-5 py-3 text-white/70 ${row.bold ? 'font-semibold text-white' : ''}`}>{row.label}</td>
                  {results.map((r, i) => {
                    const val = row.isInput ? (r as any).direction : (r.breakdown as any)[row.key];
                    const isBest = row.highlight && i === bestIndex;
                    return (
                      <td key={i} className={`text-right px-5 py-3 ${row.bold ? 'font-bold' : 'font-medium'} ${isBest ? 'text-emerald-400' : 'text-white/90'}`}>
                        {row.isInput ? (val === 'IMPORT' ? '📥 Import' : '📤 Export') : formatCurrency(val, 'USD')}
                      </td>
                    );
                  })}
                </tr>
              ))}
              {/* Difference row */}
              <tr>
                <td className="px-5 py-3 text-[var(--text-muted)] text-xs">Diferencia vs mejor</td>
                {results.map((r, i) => {
                  const diff = r.breakdown.totalLanded - results[bestIndex].breakdown.totalLanded;
                  return (
                    <td key={i} className={`text-right px-5 py-3 text-xs font-semibold ${diff === 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {diff === 0 ? '— Mejor' : `+${formatCurrency(diff, 'USD')} (+${(diff / results[bestIndex].breakdown.totalLanded * 100).toFixed(1)}%)`}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
