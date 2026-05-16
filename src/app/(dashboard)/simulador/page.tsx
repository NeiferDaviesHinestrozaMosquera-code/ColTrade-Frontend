'use client';
import { useState, useRef } from 'react';
import dynamic from 'next/dynamic';
import { SimulateTradeDto } from '@/services/simulator.service';
import { FlaskConical, BarChart3, Clock } from 'lucide-react';
import { toast, Toaster } from 'sonner';

const TABS = [
  { id: 'simulator', label: 'Simulador', icon: FlaskConical },
  { id: 'compare', label: 'Comparador', icon: BarChart3 },
  { id: 'history', label: 'Historial', icon: Clock },
] as const;

// Lazy loaded components for code splitting
const SimulatorForm = dynamic(() => import('./components/SimulatorForm'), { ssr: false, loading: () => <div className="h-96 animate-pulse bg-[#1E2536] rounded-xl" /> });
const ComparatorTab = dynamic(() => import('./components/ComparatorTab'), { ssr: false, loading: () => <div className="h-96 animate-pulse bg-[#1E2536] rounded-xl" /> });
const HistoryTab = dynamic(() => import('./components/HistoryTab'), { ssr: false, loading: () => <div className="h-96 animate-pulse bg-[#1E2536] rounded-xl" /> });

type TabId = typeof TABS[number]['id'];

export default function SimuladorPage() {
  const [activeTab, setActiveTab] = useState<TabId>('simulator');
  const [compareScenarios, setCompareScenarios] = useState<SimulateTradeDto[]>([]);

  const handleAddToCompare = (dto: SimulateTradeDto) => {
    if (compareScenarios.length >= 3) {
      toast.warning('Máximo 3 escenarios permitidos');
      return;
    }
    setCompareScenarios(prev => [...prev, dto]);
    setActiveTab('compare');
    toast.success('Escenario agregado al comparador');
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 animate-fade-in pb-12">
      <Toaster position="top-right" richColors />

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <FlaskConical className="w-5 h-5 text-white" />
          </div>
          Simulador de Comercio Exterior
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1 ml-12">
          Simula operaciones de importación y exportación con desglose completo de costos
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] w-fit">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === id
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                : 'text-[var(--text-secondary)] hover:text-white hover:bg-[var(--bg-hover)]'
            }`}>
            <Icon className="w-4 h-4" />
            {label}
            {id === 'compare' && compareScenarios.length > 0 && (
              <span className="w-5 h-5 rounded-full bg-white/20 text-[10px] flex items-center justify-center font-bold">
                {compareScenarios.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div>
        {activeTab === 'simulator' && (
          <SimulatorForm onAddToCompare={handleAddToCompare} />
        )}
        {activeTab === 'compare' && (
          <ComparatorTab initialScenarios={compareScenarios} />
        )}
        {activeTab === 'history' && (
          <HistoryTab />
        )}
      </div>
    </div>
  );
}
