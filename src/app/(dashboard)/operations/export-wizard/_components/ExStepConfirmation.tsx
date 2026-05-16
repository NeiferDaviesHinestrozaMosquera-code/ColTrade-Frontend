'use client';

import type { NandinaResult } from '@/types/market.types';
import type { CalculationResult } from '@/services/calculator.service';

interface Props {
  productName: string;
  nandinaResult: NandinaResult | null;
  destCountryName: string;
  transportMode: 'AIR' | 'SEA' | 'LAND';
  selectedPort: string;
  selectedPortData: { code: string } | undefined;
  incoterm: string;
  completedDocs: number;
  totalDocs: number;
  valueUsd: string;
  preliquidation: CalculationResult | null;
  isCalculating: boolean;
}

export function ExStepConfirmation({
  productName, nandinaResult, destCountryName, transportMode,
  selectedPort, selectedPortData, incoterm, completedDocs, totalDocs,
  valueUsd, preliquidation, isCalculating,
}: Props) {
  const transportLabel = transportMode === 'SEA' ? '🚢 Marítimo' : transportMode === 'AIR' ? '✈️ Aéreo' : '🚛 Terrestre';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Resumen de exportación</h2>
        <p className="text-sm text-[var(--text-secondary)]">Revisa los datos antes de generar tu expediente.</p>
      </div>

      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
        <Row label="Producto" value={productName} />
        {nandinaResult && <Row label="NANDINA" value={nandinaResult.code} mono />}
        <Row label="Destino" value={destCountryName} />
        <Row label="Transporte" value={transportLabel} />
        {selectedPort && <Row label="Puerto de Salida" value={`${selectedPort} ${selectedPortData ? `(${selectedPortData.code})` : ''}`} />}
        <Row label="Incoterm" value={incoterm} />
        <Row label="Documentos" value={`${completedDocs}/${totalDocs} completos`} last />
      </div>

      {/* Pre-liquidation */}
      {valueUsd && (
        <div className="bg-gradient-to-r from-[var(--brand-700)]/20 to-[var(--brand-600)]/10 border border-[var(--brand-600)]/30 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-[var(--brand-400)] mb-3">📊 Costos Logísticos Calculados</h3>
          {isCalculating ? (
            <div className="flex items-center justify-center gap-2 py-4">
              <span className="w-4 h-4 border-2 border-[var(--brand-500)] border-t-transparent rounded-full animate-spin" />
              <span className="text-sm text-[var(--text-muted)]">Calculando costos reales...</span>
            </div>
          ) : preliquidation ? (
            <>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <Cost label="FOB" value={preliquidation.inputs.fobValue} />
                <Cost label="Flete" value={preliquidation.outputs.freight} />
                <Cost label="Seguro" value={preliquidation.inputs.insurance} />
                <Cost label="Agencia" value={preliquidation.outputs.agencyFee} />
                <Cost label="Puerto" value={preliquidation.outputs.portFees} />
              </div>
              <div className="mt-3 pt-3 border-t border-[var(--brand-600)]/30 flex justify-between">
                <span className="font-semibold text-[var(--text-primary)]">Total Costo Logístico</span>
                <span className="font-bold text-[var(--brand-400)]">${Math.round(preliquidation.outputs.totalLanded).toLocaleString()} USD</span>
              </div>
            </>
          ) : (
            <p className="text-sm text-[var(--text-muted)] text-center py-2">No se pudo calcular.</p>
          )}
        </div>
      )}

      <div className="flex items-start gap-3 px-4 py-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
        <span className="text-lg mt-0.5">✅</span>
        <p className="text-sm text-emerald-400">Al confirmar, ColTrade generará automáticamente tu Checklist Inteligente.</p>
      </div>
    </div>
  );
}

function Row({ label, value, mono, last }: { label: string; value: string; mono?: boolean; last?: boolean }) {
  return (
    <div className={`wizard-summary-row ${last ? 'border-b-0' : ''}`}>
      <span className="text-[var(--text-secondary)]">{label}</span>
      <span className={`font-semibold text-[var(--text-primary)] ${mono ? 'font-mono' : ''}`}>{value}</span>
    </div>
  );
}

function Cost({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between">
      <span className="text-[var(--text-muted)]">{label}</span>
      <span className="text-[var(--text-primary)]">${value.toLocaleString()}</span>
    </div>
  );
}
