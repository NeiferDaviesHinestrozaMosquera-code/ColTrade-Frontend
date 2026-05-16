'use client';

interface Props {
  productName: string;
  valueUsd: string;
  setProductName: (v: string) => void;
  setValueUsd: (v: string) => void;
}

export function ExStepProduct({ productName, valueUsd, setProductName, setValueUsd }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">¿Qué exportas?</h2>
        <p className="text-sm text-[var(--text-secondary)]">Describe el producto que deseas exportar y su valor estimado.</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="wizard-label">Producto</label>
          <input type="text" placeholder="Ej: Café Premium, Flores Frescas, Textiles..." value={productName}
            onChange={(e) => setProductName(e.target.value)} className="wizard-input" autoFocus />
        </div>
        <div className="space-y-2">
          <label className="wizard-label">Valor Estimado (USD)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] text-sm font-medium">$</span>
            <input type="number" placeholder="0.00" value={valueUsd} onChange={(e) => setValueUsd(e.target.value)}
              className="wizard-input pl-8" min="0" step="0.01" />
          </div>
        </div>
      </div>
    </div>
  );
}
