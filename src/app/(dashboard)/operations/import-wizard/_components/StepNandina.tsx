'use client';

import type { NandinaResult } from '@/types/market.types';

interface Props {
  productName: string;
  originCountryName: string;
  valueUsd: string;
  isClassifying: boolean;
  nandinaResult: NandinaResult | null;
  classifyError: string | null;
  handleClassifyNandina: () => Promise<void>;
}

export function StepNandina({
  productName, originCountryName, valueUsd,
  isClassifying, nandinaResult, classifyError, handleClassifyNandina,
}: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Clasificación Arancelaria</h2>
        <p className="text-sm text-[var(--text-secondary)]">
          ColTrade AI está clasificando tu producto en el Sistema Arancelario NANDINA.
        </p>
      </div>

      {isClassifying ? (
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-8 flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-3 border-[var(--brand-500)] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-[var(--text-secondary)]">Analizando producto con inteligencia artificial...</p>
        </div>
      ) : nandinaResult ? (
        <div className="space-y-4">
          <div className="bg-[var(--bg-card)] border border-emerald-500/20 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-8 h-8 rounded-full bg-emerald-500/15 flex items-center justify-center text-emerald-400 text-sm">✓</span>
              <span className="text-sm font-semibold text-emerald-400">Clasificación Completada</span>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider mb-1">Código NANDINA</p>
                <p className="text-2xl font-bold text-[var(--text-primary)] font-mono">{nandinaResult.code}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider mb-1">Descripción</p>
                <p className="text-sm text-[var(--text-secondary)]">{nandinaResult.description}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider mb-1">Confianza</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 bg-[var(--bg-hover)] rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${nandinaResult.confidence * 100}%` }} />
                  </div>
                  <span className="text-sm font-semibold text-emerald-400">{(nandinaResult.confidence * 100).toFixed(0)}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Product summary mini */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Producto</p>
                <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{productName}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)]">Origen</p>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{originCountryName}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)]">Valor</p>
                <p className="text-sm font-semibold text-[var(--text-primary)]">${Number(valueUsd).toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-8 text-center">
          <p className="text-[var(--text-muted)]">{classifyError || 'No se encontró clasificación. Intenta con otra descripción.'}</p>
          <button onClick={handleClassifyNandina} className="mt-4 px-4 py-2 bg-[var(--brand-600)] text-white rounded-lg text-sm">Reintentar</button>
        </div>
      )}
    </div>
  );
}
