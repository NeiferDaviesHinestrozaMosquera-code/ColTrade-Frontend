'use client';

import type { ImportWizardState, ImportWizardActions } from '../_hooks/use-import-wizard';

type Props = Pick<ImportWizardState, 'productName' | 'originCountry' | 'weightKg' | 'valueUsd' | 'countries'> &
  Pick<ImportWizardActions, 'setProductName' | 'setOriginCountry' | 'setWeightKg' | 'setValueUsd'>;

export function StepProductInfo({
  productName, originCountry, weightKg, valueUsd, countries,
  setProductName, setOriginCountry, setWeightKg, setValueUsd,
}: Props) {
  return (
    <div className="space-y-6">
      {/* AI Chat Bubble */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
          <span className="text-sm">🤖</span> ColTrade AI
        </div>
        <div className="ai-chat-bubble">
          <p className="font-medium mb-2">Hola, soy tu asistente de importación.</p>
          <p className="mb-2">Para comenzar necesito:</p>
          <ul className="space-y-1 text-sm">
            <li>• ¿Qué producto deseas importar?</li>
            <li>• ¿Cuál es su país de origen?</li>
            <li>• ¿Cuánto pesa aproximadamente?</li>
          </ul>
        </div>
        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <span className="w-4 h-4 rounded bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-center text-[8px]">🌐</span>
          Generando pre-liquidación...
        </div>
      </div>

      {/* Form Fields */}
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="wizard-label">Producto</label>
          <div className="relative">
            <input
              type="text"
              placeholder="Ej: Componentes electrónicos, Textiles..."
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="wizard-input pr-10"
              autoFocus
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="2" width="20" height="20" rx="2" />
                <path d="M7 7h.01M17 7h.01M7 17h.01M17 17h.01M12 12h.01" />
              </svg>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="wizard-label">Origen</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm">🌐</span>
              <select value={originCountry} onChange={(e) => setOriginCountry(e.target.value)} className="wizard-input pl-9">
                <option value="">País</option>
                {countries.filter((c) => c.code !== 'CO').map((c) => (
                  <option key={c.code} value={c.code}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <label className="wizard-label">Peso (KG)</label>
            <div className="relative">
              <input type="number" placeholder="0" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className="wizard-input pr-8" min="0" step="0.1" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] text-xs">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v18M3 12h18" /></svg>
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="wizard-label">Valor Estimado (USD)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] text-sm font-medium">$</span>
            <input type="number" placeholder="0.00" value={valueUsd} onChange={(e) => setValueUsd(e.target.value)} className="wizard-input pl-8" min="0" step="0.01" />
          </div>
        </div>
      </div>
    </div>
  );
}
