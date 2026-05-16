'use client';

interface Port {
  name: string;
  code: string;
  region: string;
  icon: string;
}

interface Props {
  ports: Port[];
  selectedPort: string;
  setSelectedPort: (v: string) => void;
}

function PortGroup({ title, icon, ports, selectedPort, setSelectedPort }: { title: string; icon: string; ports: Port[]; selectedPort: string; setSelectedPort: (v: string) => void }) {
  if (ports.length === 0) return null;
  return (
    <div>
      <h3 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-3 flex items-center gap-2">
        <span>{icon}</span> {title}
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {ports.map((port) => (
          <button
            key={port.name}
            onClick={() => setSelectedPort(port.name)}
            className={`port-card text-left ${selectedPort === port.name ? 'active' : ''}`}
          >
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
  );
}

export function StepPortSelection({ ports, selectedPort, setSelectedPort }: Props) {
  const seaPorts = ports.filter((p) => p.icon === '⚓');
  const airPorts = ports.filter((p) => p.icon === '✈️');
  const landPorts = ports.filter((p) => p.icon === '🚛');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Puerto de entrada</h2>
        <p className="text-sm text-[var(--text-secondary)]">Selecciona el puerto por donde ingresará tu mercancía.</p>
      </div>
      <div className="space-y-6">
        <PortGroup title="Puertos Marítimos" icon="⚓" ports={seaPorts} selectedPort={selectedPort} setSelectedPort={setSelectedPort} />
        <PortGroup title="Aeropuertos Principales" icon="✈️" ports={airPorts} selectedPort={selectedPort} setSelectedPort={setSelectedPort} />
        <PortGroup title="Pasos Fronterizos Terrestres" icon="🚛" ports={landPorts} selectedPort={selectedPort} setSelectedPort={setSelectedPort} />
      </div>
    </div>
  );
}
