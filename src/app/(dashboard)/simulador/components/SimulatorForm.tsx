'use client';
import { useState, useEffect, useCallback } from 'react';
import { SimulateTradeDto, SimulationResult, runSimulation, saveSimulation } from '@/services/simulator.service';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';
import {
  ArrowDownToLine, ArrowUpFromLine, Ship, Plane, Truck,
  Package, Globe, DollarSign, Shield, Save, BarChart3
} from 'lucide-react';

const COUNTRIES = [
  'Colombia','Estados Unidos','China','México','Brasil','Alemania',
  'España','Japón','Corea del Sur','India','Chile','Perú','Ecuador',
  'Canadá','Francia','Italia','Reino Unido','Argentina','Panamá','Turquía',
];

const PORTS_IMPORT = [
  'Buenaventura (SPRB/TCBUEN)','Cartagena (SPRC)','Barranquilla (SPRB)','Santa Marta','Bogotá (El Dorado)',
];
const PORTS_EXPORT = [
  'Buenaventura','Cartagena','Barranquilla','Santa Marta','Bogotá (El Dorado)','Ipiales (Terrestre)',
];

const INCOTERMS = ['FOB','CIF','EXW','DDP','FCA','CFR'];

interface Props {
  onResult?: (r: SimulationResult) => void;
  onAddToCompare?: (dto: SimulateTradeDto) => void;
}

export default function SimulatorForm({ onResult, onAddToCompare }: Props) {
  const [direction, setDirection] = useState<'IMPORT' | 'EXPORT'>('IMPORT');
  const [productName, setProductName] = useState('');
  const [nandinaCode, setNandinaCode] = useState('');
  const [incoterm, setIncoterm] = useState('FOB');
  const [originCountry, setOriginCountry] = useState('China');
  const [destCountry, setDestCountry] = useState('Colombia');
  const [port, setPort] = useState(PORTS_IMPORT[0]);
  const [fobValue, setFobValue] = useState('10000');
  const [insurance, setInsurance] = useState('100');
  const [freightMode, setFreightMode] = useState('sea');
  const [dutyPercent, setDutyPercent] = useState('10');
  const [weightKg, setWeightKg] = useState('');
  const [quantity, setQuantity] = useState('');
  const [trmRate, setTrmRate] = useState('4200');
  const [hasIcui, setHasIcui] = useState(false);
  const [hasIbua, setHasIbua] = useState(false);
  const [exportTax, setExportTax] = useState('0');
  const [certOriginCost, setCertOriginCost] = useState('50');
  const [phytosanitaryCost, setPhytosanitaryCost] = useState('80');

  const [result, setResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const buildDto = useCallback((): SimulateTradeDto => ({
    direction,
    productName: productName || 'Producto sin nombre',
    nandinaCode: nandinaCode || undefined,
    incoterm,
    originCountry: direction === 'IMPORT' ? originCountry : 'Colombia',
    destCountry: direction === 'IMPORT' ? 'Colombia' : destCountry,
    port,
    fobValue: parseFloat(fobValue) || 0,
    insurance: parseFloat(insurance) || 0,
    freightMode,
    dutyPercent: parseFloat(dutyPercent) || 0,
    weightKg: weightKg ? parseFloat(weightKg) : undefined,
    quantity: quantity ? parseInt(quantity) : undefined,
    trmRate: trmRate ? parseFloat(trmRate) : undefined,
    hasIcui,
    hasIbua,
    exportTax: direction === 'EXPORT' ? parseFloat(exportTax) || 0 : undefined,
    certOriginCost: direction === 'EXPORT' ? parseFloat(certOriginCost) || 0 : undefined,
    phytosanitaryCost: direction === 'EXPORT' ? parseFloat(phytosanitaryCost) || 0 : undefined,
  }), [direction,productName,nandinaCode,incoterm,originCountry,destCountry,port,fobValue,insurance,freightMode,dutyPercent,weightKg,quantity,trmRate,hasIcui,hasIbua,exportTax,certOriginCost,phytosanitaryCost]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      const fob = parseFloat(fobValue) || 0;
      if (fob <= 0) return;
      setLoading(true);
      try {
        const res = await runSimulation(buildDto());
        setResult(res);
        onResult?.(res);
      } catch { /* silently fail during typing */ }
      finally { setLoading(false); }
    }, 400);
    return () => clearTimeout(timer);
  }, [direction,fobValue,insurance,freightMode,dutyPercent,port,incoterm,trmRate,hasIcui,hasIbua,exportTax,certOriginCost,phytosanitaryCost,originCountry,destCountry]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveSimulation(buildDto());
      toast.success('Simulación guardada exitosamente');
    } catch { toast.error('Error al guardar'); }
    finally { setSaving(false); }
  };

  const isImport = direction === 'IMPORT';
  const ports = isImport ? PORTS_IMPORT : PORTS_EXPORT;

  // cost distribution for pie chart
  const bd = result?.breakdown;
  const pieItems = bd ? [
    { label: 'FOB', value: bd.fobValue, color: '#6366f1' },
    { label: 'Flete', value: bd.freight, color: '#3b82f6' },
    { label: 'Seguro', value: bd.insurance, color: '#06b6d4' },
    { label: 'Impuestos', value: bd.totalTaxes, color: '#f59e0b' },
    { label: 'Logística', value: bd.agencyFee + bd.portFees + bd.certOriginCost + bd.phytosanitaryCost, color: '#10b981' },
  ].filter(i => i.value > 0) : [];
  const pieTotal = pieItems.reduce((s, i) => s + i.value, 0);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* ─── LEFT: Form ───────────────────────────────────────────────── */}
      <div className="xl:col-span-7 space-y-5">

        {/* Direction Toggle */}
        <div className="flex gap-2 p-1 bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)]">
          <button onClick={() => { setDirection('IMPORT'); setPort(PORTS_IMPORT[0]); }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-all ${isImport ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-500/25' : 'text-[var(--text-secondary)] hover:text-white'}`}>
            <ArrowDownToLine className="w-4 h-4" /> Importación
          </button>
          <button onClick={() => { setDirection('EXPORT'); setPort(PORTS_EXPORT[0]); }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-all ${!isImport ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-lg shadow-emerald-500/25' : 'text-[var(--text-secondary)] hover:text-white'}`}>
            <ArrowUpFromLine className="w-4 h-4" /> Exportación
          </button>
        </div>

        {/* Section: Producto */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Package className="w-4 h-4 text-indigo-400" /> Producto
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Nombre del producto</label>
              <input value={productName} onChange={e => setProductName(e.target.value)} placeholder="Ej: Café Premium"
                className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 transition-colors" />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Código NANDINA (opcional)</label>
              <input value={nandinaCode} onChange={e => setNandinaCode(e.target.value)} placeholder="Ej: 0901.11.00.00"
                className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 transition-colors" />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Peso (kg)</label>
              <input type="number" value={weightKg} onChange={e => setWeightKg(e.target.value)} placeholder="Opcional"
                className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 transition-colors" />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Cantidad (unidades)</label>
              <input type="number" value={quantity} onChange={e => setQuantity(e.target.value)} placeholder="Opcional"
                className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 transition-colors" />
            </div>
          </div>
        </div>

        {/* Section: Origen/Destino */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Globe className="w-4 h-4 text-blue-400" /> Origen y Destino
          </h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">{isImport ? 'País de origen' : 'País destino'}</label>
              <select value={isImport ? originCountry : destCountry}
                onChange={e => isImport ? setOriginCountry(e.target.value) : setDestCountry(e.target.value)}
                className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500">
                {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Incoterm</label>
              <select value={incoterm} onChange={e => setIncoterm(e.target.value)}
                className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500">
                {INCOTERMS.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Puerto</label>
              <select value={port} onChange={e => setPort(e.target.value)}
                className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500">
                {ports.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          {/* Freight mode */}
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-2">Método de transporte</label>
            <div className="flex gap-2">
              {[
                { val: 'sea', icon: Ship, label: 'Marítimo' },
                { val: 'air', icon: Plane, label: 'Aéreo' },
                { val: 'land', icon: Truck, label: 'Terrestre' },
              ].map(({ val, icon: Icon, label }) => (
                <button key={val} onClick={() => setFreightMode(val)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold border transition-all ${freightMode === val
                    ? 'border-indigo-500 bg-indigo-600/20 text-white shadow-md'
                    : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-indigo-500/50'}`}>
                  <Icon className="w-4 h-4" /> {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Section: Valores */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-amber-400" /> Valores Financieros
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Valor FOB (USD)</label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-[var(--text-muted)] text-sm">$</span>
                <input type="number" value={fobValue} onChange={e => setFobValue(e.target.value)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg pl-7 pr-3 py-2 text-sm text-white outline-none focus:border-indigo-500 transition-colors" />
              </div>
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Seguro (USD)</label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-[var(--text-muted)] text-sm">$</span>
                <input type="number" value={insurance} onChange={e => setInsurance(e.target.value)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg pl-7 pr-3 py-2 text-sm text-white outline-none focus:border-indigo-500 transition-colors" />
              </div>
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Arancel (%)</label>
              <div className="relative">
                <input type="number" value={dutyPercent} onChange={e => setDutyPercent(e.target.value)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 transition-colors" />
                <span className="absolute right-3 top-2 text-[var(--text-muted)] text-sm">%</span>
              </div>
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">TRM (COP/USD)</label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-[var(--text-muted)] text-sm">$</span>
                <input type="number" value={trmRate} onChange={e => setTrmRate(e.target.value)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg pl-7 pr-3 py-2 text-sm text-white outline-none focus:border-indigo-500 transition-colors" />
              </div>
            </div>
          </div>

          {/* Import-specific taxes */}
          {isImport && (
            <div className="flex gap-4 pt-2">
              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input type="checkbox" checked={hasIcui} onChange={e => setHasIcui(e.target.checked)}
                  className="w-4 h-4 rounded bg-[var(--bg-input)] border-[var(--border-subtle)] accent-indigo-500" />
                ICUI (Ultraprocesados 20%)
              </label>
              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input type="checkbox" checked={hasIbua} onChange={e => setHasIbua(e.target.checked)}
                  className="w-4 h-4 rounded bg-[var(--bg-input)] border-[var(--border-subtle)] accent-indigo-500" />
                IBUA (Bebidas azucaradas 5%)
              </label>
            </div>
          )}

          {/* Export-specific costs */}
          {!isImport && (
            <div className="grid grid-cols-3 gap-4 pt-2 border-t border-[var(--border-subtle)]">
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">Imp. Exportación (%)</label>
                <input type="number" value={exportTax} onChange={e => setExportTax(e.target.value)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">Cert. Origen (USD)</label>
                <input type="number" value={certOriginCost} onChange={e => setCertOriginCost(e.target.value)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">Fitosanitario (USD)</label>
                <input type="number" value={phytosanitaryCost} onChange={e => setPhytosanitaryCost(e.target.value)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─── RIGHT: Results Panel ─────────────────────────────────────── */}
      <div className="xl:col-span-5">
        <div className="sticky top-20 space-y-5">
          <div className="bg-gradient-to-br from-[#1a1f35] to-[#151928] border border-[#2a3352] rounded-xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-400" /> Desglose de Costos
              </h3>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${isImport ? 'bg-indigo-500/20 text-indigo-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
                {isImport ? 'Importación' : 'Exportación'}
              </span>
            </div>

            {loading || !bd ? (
              <div className="space-y-3 animate-pulse">
                {[1,2,3,4,5].map(i => (
                  <div key={i} className="flex justify-between">
                    <div className="h-4 bg-[#2a3352] rounded w-28" />
                    <div className="h-4 bg-[#2a3352] rounded w-16" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {/* Breakdown rows */}
                {[
                  { label: 'Valor FOB', value: bd.fobValue },
                  { label: 'Flete internacional', value: bd.freight },
                  { label: 'Seguro', value: bd.insurance },
                  { label: 'Valor CIF', value: bd.cifValue, bold: true },
                  ...(isImport ? [
                    { label: `Arancel (${dutyPercent}%)`, value: bd.dutyAmount },
                    { label: 'IVA (19%)', value: bd.ivaAmount },
                    ...(bd.icuiAmount > 0 ? [{ label: 'ICUI (20%)', value: bd.icuiAmount }] : []),
                    ...(bd.ibuaAmount > 0 ? [{ label: 'IBUA (5%)', value: bd.ibuaAmount }] : []),
                  ] : [
                    ...(bd.exportTaxAmount > 0 ? [{ label: 'Imp. Exportación', value: bd.exportTaxAmount }] : []),
                    { label: 'Cert. Origen', value: bd.certOriginCost },
                    { label: 'Fitosanitario', value: bd.phytosanitaryCost },
                  ]),
                  { label: 'Agencia Aduanera', value: bd.agencyFee },
                  { label: 'Gastos Portuarios', value: bd.portFees },
                ].map((row, i) => (
                  <div key={i} className={`flex justify-between text-sm ${row.bold ? 'font-semibold text-white border-t border-b border-[#2a3352] py-2 my-1' : ''}`}>
                    <span className="text-white/70">{row.label}</span>
                    <span className="text-white/90 font-medium">{formatCurrency(row.value, 'USD')}</span>
                  </div>
                ))}

                <hr className="border-[#2a3352] my-3" />

                {/* Total */}
                <div>
                  <p className="text-[10px] font-bold text-white/50 tracking-wider mb-1">COSTO TOTAL EN DESTINO</p>
                  <p className={`text-3xl font-black ${isImport ? 'text-indigo-400' : 'text-emerald-400'}`}>
                    {formatCurrency(bd.totalLanded, 'USD')}
                  </p>
                  {bd.totalLandedCOP && (
                    <p className="text-sm text-white/50 mt-1">
                      ≈ {formatCurrency(bd.totalLandedCOP, 'COP')}
                    </p>
                  )}
                </div>

                {/* Mini pie chart */}
                {pieItems.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-[#2a3352]">
                    <p className="text-[10px] font-bold text-white/50 tracking-wider mb-3">DISTRIBUCIÓN DE COSTOS</p>
                    <div className="flex gap-1 h-3 rounded-full overflow-hidden mb-3">
                      {pieItems.map((item, i) => (
                        <div key={i} style={{ width: `${(item.value / pieTotal * 100)}%`, backgroundColor: item.color }}
                          className="transition-all duration-500" title={`${item.label}: ${(item.value / pieTotal * 100).toFixed(1)}%`} />
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {pieItems.map((item, i) => (
                        <div key={i} className="flex items-center gap-1.5 text-[11px] text-white/60">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                          {item.label} ({(item.value / pieTotal * 100).toFixed(0)}%)
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button onClick={handleSave} disabled={saving}
                    className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                    <Save className="w-4 h-4" /> {saving ? 'Guardando...' : 'Guardar'}
                  </button>
                  {onAddToCompare && (
                    <button onClick={() => onAddToCompare(buildDto())}
                      className="flex-1 py-2.5 border border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/10 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2">
                      <BarChart3 className="w-4 h-4" /> Comparar
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
