'use client';

interface Props {
  destCountry: string;
  transportMode: 'AIR' | 'SEA' | 'LAND';
  selectedPort: string;
  incoterm: string;
  countries: { code: string; name: string }[];
  ports: { name: string; code: string; region: string; icon: string }[];
  incoterms: { code: string; name: string }[];
  setDestCountry: (v: string) => void;
  setTransportMode: (v: 'AIR' | 'SEA' | 'LAND') => void;
  setSelectedPort: (v: string) => void;
  setIncoterm: (v: string) => void;
}

export function ExStepDestination({
  destCountry, transportMode, selectedPort, incoterm,
  countries, ports, incoterms,
  setDestCountry, setTransportMode, setSelectedPort, setIncoterm,
}: Props) {
  const filteredPorts = ports.filter((p) => {
    if (transportMode === 'AIR') return p.icon === '✈️';
    if (transportMode === 'SEA') return p.icon === '⚓';
    if (transportMode === 'LAND') return p.icon === '🚛';
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">¿A dónde exportas?</h2>
        <p className="text-sm text-[var(--text-secondary)]">Selecciona el país de destino y el modo de transporte.</p>
      </div>

      {/* País destino */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-[var(--text-primary)]">País de destino</label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg">🌐</span>
          <select value={destCountry} onChange={(e) => setDestCountry(e.target.value)} className="wizard-input pl-10">
            <option value="">Seleccionar país destino</option>
            {countries.filter((c) => c.code !== 'CO').map((c) => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Modo de transporte */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-[var(--text-primary)]">Modo de transporte principal</label>
        <div className="transport-toggle-container">
          {([['AIR', '✈️', 'Aéreo'], ['SEA', '🚢', 'Marítimo'], ['LAND', '🚛', 'Terrestre']] as const).map(([mode, icon, label]) => (
            <button key={mode} type="button" onClick={() => setTransportMode(mode)}
              className={`transport-toggle-btn ${transportMode === mode ? 'active' : ''}`}>
              <span className="text-lg">{icon}</span> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Puerto de Salida */}
      <div className="space-y-3 pt-2">
        <label className="text-sm font-medium text-[var(--text-primary)] block">Punto de salida (Colombia)</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
          {filteredPorts.map((port) => (
            <button key={port.name} onClick={() => setSelectedPort(port.name)}
              className={`port-card text-left ${selectedPort === port.name ? 'active' : ''}`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 shrink-0 rounded-lg flex items-center justify-center text-lg ${selectedPort === port.name ? 'bg-[var(--brand-600)] text-white' : 'bg-[var(--bg-hover)] text-[var(--text-muted)]'}`}>
                  {port.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[var(--text-primary)] truncate" title={port.name}>{port.name}</p>
                  <p className="text-xs text-[var(--text-muted)] truncate">{port.region} · {port.code}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Incoterm */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-[var(--text-primary)]">Incoterm</label>
        <select value={incoterm} onChange={(e) => setIncoterm(e.target.value)} className="wizard-input">
          <option value="">Ej. FOB, CIF, EXW...</option>
          {incoterms.map((i) => (<option key={i.code} value={i.code}>{i.code} — {i.name}</option>))}
        </select>
      </div>
    </div>
  );
}
