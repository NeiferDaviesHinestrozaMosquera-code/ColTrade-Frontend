'use client';

import type { NandinaResult } from '@/types/market.types';
import type { CalculationResult } from '@/services/calculator.service';

interface Props {
  productName: string;
  originCountryName: string;
  weightKg: string;
  valueUsd: string;
  selectedPort: string;
  selectedPortData: { code: string } | undefined;
  nandinaResult: NandinaResult | null;
  preliquidation: CalculationResult | null;
  isCalculating: boolean;
}

export function StepSummary({
  productName, originCountryName, weightKg, valueUsd,
  selectedPort, selectedPortData, nandinaResult, preliquidation, isCalculating,
}: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Resumen del expediente</h2>
        <p className="text-sm text-[var(--text-secondary)]">Revisa los datos antes de continuar con el expediente.</p>
      </div>

      {/* Summary Table */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
        <SummaryRow label="Producto" value={productName} />
        <SummaryRow label="Origen" value={originCountryName} />
        <SummaryRow label="Peso" value={`${weightKg} kg`} />
        <SummaryRow label="Valor Estimado" value={`$${Number(valueUsd).toLocaleString()} USD`} />
        {nandinaResult && <SummaryRow label="NANDINA" value={nandinaResult.code} mono />}
        <SummaryRow label="Puerto de Entrada" value={`${selectedPort} ${selectedPortData ? `(${selectedPortData.code})` : ''}`} />
        <SummaryRow label="Destino" value="Colombia 🇨🇴" last />
      </div>

      {/* Pre-liquidation */}
      <div className="bg-gradient-to-r from-[var(--brand-700)]/20 to-[var(--brand-600)]/10 border border-[var(--brand-600)]/30 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-[var(--brand-400)] mb-3">📊 Pre-Liquidación Calculada</h3>
        {isCalculating ? (
          <div className="flex items-center justify-center gap-2 py-4">
            <span className="w-4 h-4 border-2 border-[var(--brand-500)] border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-[var(--text-muted)]">Calculando costos reales...</span>
          </div>
        ) : preliquidation ? (
          <>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <CostRow label="FOB" value={preliquidation.inputs.fobValue} />
              <CostRow label="Flete" value={preliquidation.outputs.freight} />
              <CostRow label="Seguro" value={preliquidation.inputs.insurance} />
              <CostRow label="CIF" value={preliquidation.outputs.cifValue} />
              <CostRow label={`Arancel (${preliquidation.inputs.dutyPercent}%)`} value={preliquidation.outputs.dutyAmount} />
              <CostRow label="IVA (19%)" value={preliquidation.outputs.ivaAmount} />
              <CostRow label="Agencia" value={preliquidation.outputs.agencyFee} />
              <CostRow label="Puerto" value={preliquidation.outputs.portFees} />
            </div>
            <div className="mt-3 pt-3 border-t border-[var(--brand-600)]/30 flex justify-between">
              <span className="font-semibold text-[var(--text-primary)]">Total Landed Cost</span>
              <span className="font-bold text-[var(--brand-400)]">${Math.round(preliquidation.outputs.totalLanded).toLocaleString()} USD</span>
            </div>
          </>
        ) : (
          <p className="text-sm text-[var(--text-muted)] text-center py-2">No se pudo calcular. Revisa los datos ingresados.</p>
        )}
      </div>

      <p className="text-xs text-center text-[var(--text-muted)]">
        Al continuar, ColTrade procesará estos datos para calcular aranceles y fletes aproximados.
      </p>
    </div>
  );
}

// ── Micro-components (DRY) ────────────────────────────────────────────────────

function SummaryRow({ label, value, mono, last }: { label: string; value: string; mono?: boolean; last?: boolean }) {
  return (
    <div className={`wizard-summary-row ${last ? 'border-b-0' : ''}`}>
      <span className="text-[var(--text-secondary)]">{label}</span>
      <span className={`font-semibold text-[var(--text-primary)] ${mono ? 'font-mono' : ''}`}>{value}</span>
    </div>
  );
}

function CostRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between">
      <span className="text-[var(--text-muted)]">{label}</span>
      <span className="text-[var(--text-primary)]">${value.toLocaleString()}</span>
    </div>
  );
}
