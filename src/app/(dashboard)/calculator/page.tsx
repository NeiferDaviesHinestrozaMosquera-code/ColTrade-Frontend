'use client';

import { useState, useEffect } from 'react';
import { formatCurrency } from '@/lib/utils';
import * as calculatorService from '@/services/calculator.service';
import { toast, Toaster } from 'sonner';

export default function CalculatorPage() {
  const [fobValue, setFobValue] = useState<string>('5000');
  const [insurance, setInsurance] = useState<string>('50');
  const [freightMode, setFreightMode] = useState<'sea' | 'air'>('sea');
  const [port, setPort] = useState<string>('Buenaventura (SPRB/TCBUEN)');
  const [dutyPercent, setDutyPercent] = useState<string>('10');

  const [result, setResult] = useState<calculatorService.CalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Recalcular automáticamente si cambian los inputs
  useEffect(() => {
    const handleCalculate = async () => {
      const fob = parseFloat(fobValue) || 0;
      const ins = parseFloat(insurance) || 0;
      const duty = parseFloat(dutyPercent) || 0;

      setIsCalculating(true);
      try {
        const res = await calculatorService.calculateCost({
          fobValue: fob,
          insurance: ins,
          freightMode,
          dutyPercent: duty,
          port,
        });
        setResult(res);
      } catch (err) {
        console.error(err);
      } finally {
        setIsCalculating(false);
      }
    };

    const timer = setTimeout(() => handleCalculate(), 300); // debounce
    return () => clearTimeout(timer);
  }, [fobValue, insurance, freightMode, port, dutyPercent]);

  const handleSaveQuote = async () => {
    if (!result) return;
    setIsSaving(true);
    try {
      await calculatorService.saveQuote({
        fobValue: parseFloat(fobValue) || 0,
        insurance: parseFloat(insurance) || 0,
        freightMode,
        dutyPercent: parseFloat(dutyPercent) || 0,
        port,
      });
      toast.success('Cotización guardada exitosamente');
    } catch (err) {
      toast.error('Error al guardar la cotización');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-12">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Calculadora de Costos Aduaneros</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Estima el costo en destino (Landed Cost) de tus importaciones</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Lado Izquierdo: Formulario */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-6 space-y-5">
            <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
              <span className="text-[var(--accent-orange)]">📊</span> Parámetros de Importación
            </h2>

            {/* FOB */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Valor FOB del Producto (USD)</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-[var(--text-muted)]">$</span>
                <input
                  type="number"
                  value={fobValue}
                  onChange={(e) => setFobValue(e.target.value)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg pl-8 pr-4 py-2 text-white outline-none focus:border-[var(--accent-primary)]"
                />
              </div>
            </div>

            {/* Seguro */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Seguro (USD)</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-[var(--text-muted)]">$</span>
                <input
                  type="number"
                  value={insurance}
                  onChange={(e) => setInsurance(e.target.value)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg pl-8 pr-4 py-2 text-white outline-none focus:border-[var(--accent-primary)]"
                />
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-1">Mínimo sugerido: 1% del FOB</p>
            </div>

            {/* Flete Mode */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Método de Flete Internacional</label>
              <div className="flex gap-2 p-1 bg-[var(--bg-surface)] rounded-lg border border-[var(--border-subtle)]">
                <button
                  onClick={() => setFreightMode('air')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-colors ${
                    freightMode === 'air' ? 'bg-[var(--accent-primary)] text-white' : 'text-[var(--text-secondary)] hover:text-white'
                  }`}
                >
                  <span>✈️</span> Aéreo
                </button>
                <button
                  onClick={() => setFreightMode('sea')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-colors ${
                    freightMode === 'sea' ? 'bg-[var(--accent-primary)] text-white' : 'text-[var(--text-secondary)] hover:text-white'
                  }`}
                >
                  <span>🚢</span> Marítimo
                </button>
              </div>
            </div>

            {/* Puerto */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Puerto de Ingreso</label>
              <select
                value={port}
                onChange={(e) => setPort(e.target.value)}
                className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--accent-primary)]"
              >
                <option value="Buenaventura (SPRB/TCBUEN)">Buenaventura (SPRB/TCBUEN)</option>
                <option value="Cartagena (SPRC)">Cartagena (SPRC)</option>
                <option value="Barranquilla (SPRB)">Barranquilla (SPRB)</option>
                <option value="Santa Marta">Santa Marta</option>
              </select>
            </div>

            {/* Arancel */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Arancel Aduanero (%)</label>
              <div className="relative">
                <input
                  type="number"
                  value={dutyPercent}
                  onChange={(e) => setDutyPercent(e.target.value)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--accent-primary)]"
                />
                <span className="absolute right-3 top-2.5 text-[var(--text-muted)]">%</span>
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-1">Ej. 5, 10, 15 (depende de la subpartida NANDINA)</p>
            </div>

          </div>
        </div>

        {/* Lado Derecho: Resumen */}
        <div className="lg:col-span-5">
          <div className="bg-[#1E2536] border border-[#2D3D60] rounded-xl p-6 sticky top-6 shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-white">Resumen de Costos</h3>
              <span className="px-2 py-1 bg-[#2D3D60] rounded-full text-[10px] font-bold text-white/70 uppercase tracking-wider">
                Base CIF Estimada
              </span>
            </div>

            {isCalculating || !result ? (
              <div className="space-y-4 animate-pulse">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="flex justify-between">
                    <div className="h-4 bg-[#2D3D60] rounded w-32"></div>
                    <div className="h-4 bg-[#2D3D60] rounded w-16"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-white/80">Valor CIF (FOB + Flete + Seg.)</span>
                  <span className="text-white font-medium">{formatCurrency(result.outputs.cifValue, 'USD')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/70">Arancel ({dutyPercent}%)</span>
                  <span className="text-white/80">{formatCurrency(result.outputs.dutyAmount, 'USD')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/70">IVA (19%)</span>
                  <span className="text-white/80">{formatCurrency(result.outputs.ivaAmount, 'USD')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/70">Agencia de Aduanas</span>
                  <span className="text-white/80">{formatCurrency(result.outputs.agencyFee, 'USD')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/70">Gastos Portuarios</span>
                  <span className="text-white/80">{formatCurrency(result.outputs.portFees, 'USD')}</span>
                </div>

                <hr className="border-[#2D3D60] my-4" />

                <div>
                  <p className="text-[10px] font-bold text-white/60 tracking-wider mb-1">COSTO TOTAL EN DESTINO (LANDED COST)</p>
                  <p className="text-3xl font-bold text-[var(--accent-orange)]">
                    {formatCurrency(result.outputs.totalLanded, 'USD')}
                  </p>
                </div>

                <div className="pt-6">
                  <button
                    onClick={handleSaveQuote}
                    disabled={isSaving}
                    className="w-full py-3 bg-[var(--accent-orange)] hover:bg-[#e67300] text-white rounded-lg font-bold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <span>{isSaving ? 'Guardando...' : '💾 Guardar Cotización'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
