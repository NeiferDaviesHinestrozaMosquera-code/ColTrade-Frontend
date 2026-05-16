'use client';
import { useState } from 'react';
import { useDianStatus, useDianStart, useDianClose, useDianQuery } from '@/hooks/use-dian';

export default function DianPage() {
  const [nitInput, setNitInput] = useState('');
  const { data: status, isLoading: statusLoading } = useDianStatus();
  const startMutation = useDianStart();
  const closeMutation = useDianClose();
  const queryMutation = useDianQuery();

  const active = status?.active || false;
  const rutData = status?.data;

  const handleStart = () => {
    if (!nitInput) return;
    startMutation.mutate(nitInput);
  };

  const handleQuery = () => {
    queryMutation.mutate(active ? undefined : nitInput);
  };

  const handleClose = () => {
    closeMutation.mutate();
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Consulta DIAN — Portal MUISCA</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Extrae información del RUT, estado tributario y obligaciones directamente desde la DIAN
          </p>
        </div>
        <div className="flex items-center gap-2 bg-[var(--bg-card)] px-3 py-1.5 rounded-full border border-[var(--border-subtle)] text-xs font-medium">
          <span className={`w-2.5 h-2.5 rounded-full ${active ? 'bg-[var(--success)] animate-pulse-dot' : 'bg-[var(--text-muted)]'}`} />
          <span className={active ? 'text-[var(--success)]' : 'text-[var(--text-muted)]'}>
            {active ? 'Sesión DIAN Activa' : 'Sin sesión activa'}
          </span>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-gradient-to-r from-indigo-500/10 to-emerald-500/5 border border-indigo-500/20 rounded-xl p-5 shadow-sm">
        <div className="flex gap-4">
          <div className="text-3xl">🤖</div>
          <div>
            <h3 className="font-semibold text-[var(--text-primary)] mb-2">¿Cómo funciona?</h3>
            <ol className="text-sm text-[var(--text-secondary)] space-y-1.5 list-decimal list-inside">
              <li>Ingresa el NIT de la empresa a consultar y haz clic en <strong>&quot;Iniciar Sesión DIAN&quot;</strong>.</li>
              <li>Se abrirá un <strong>navegador automático</strong> con el portal MUISCA pre-llenado.</li>
              <li>Resuelve el <strong>CAPTCHA</strong> y haz clic en &quot;Buscar&quot; en ese navegador.</li>
              <li>El sistema capturará la sesión y mostrará los datos automáticamente aquí.</li>
            </ol>
            <p className="text-xs text-[var(--success)] font-medium mt-3 flex items-center gap-1.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
              La sesión se mantiene activa por 8 horas sin necesidad de repetir el proceso.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Login Panel */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-6 shadow-sm flex flex-col">
          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-5 flex items-center gap-2">
            🔑 Iniciar Sesión DIAN
          </h3>

          <div className="space-y-2 flex-grow">
            <label className="block text-sm font-medium text-[var(--text-primary)]">
              NIT de la empresa a consultar
            </label>
            <input
              type="text"
              value={nitInput}
              onChange={(e) => setNitInput(e.target.value.replace(/\D/g, ''))}
              placeholder="Ej: 800197268 (sin guion)"
              disabled={active || startMutation.isPending}
              maxLength={15}
              className="w-full px-4 py-2.5 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-white font-mono placeholder:font-sans focus:outline-none focus:border-[var(--brand-500)] disabled:opacity-50 transition-colors"
            />
            <p className="text-xs text-[var(--text-muted)]">Ingresa solo los dígitos del NIT, sin punto ni guion de verificación.</p>
          </div>

          <div className="flex flex-col gap-3 mt-8">
            {!active ? (
              <button
                onClick={handleStart}
                disabled={!nitInput || startMutation.isPending}
                className="w-full py-2.5 px-4 bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {startMutation.isPending ? '⏳ Esperando resolución del CAPTCHA...' : '🖥️ Iniciar Sesión DIAN'}
              </button>
            ) : (
              <>
                <div className="p-3 bg-[var(--success)]/10 border border-[var(--success)]/20 rounded-lg">
                  <div className="text-sm font-semibold text-[var(--success)] flex items-center gap-2">
                    ✅ Sesión DIAN Activa
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] mt-1 ml-6">
                    NIT de trabajo: <span className="font-mono text-[var(--text-primary)]">{status?.nit || nitInput}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleQuery}
                    disabled={queryMutation.isPending}
                    className="flex-1 py-2.5 px-4 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] border border-[var(--border-strong)] text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                  >
                    {queryMutation.isPending ? 'Consultando...' : '🔄 Actualizar RUT'}
                  </button>
                  <button
                    onClick={handleClose}
                    disabled={closeMutation.isPending}
                    className="flex-1 py-2.5 px-4 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg font-medium transition-colors border border-red-500/20 disabled:opacity-50"
                  >
                    🚪 Cerrar sesión
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right: Results Panel */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-5">
            📋 Datos del RUT
          </h3>

          {statusLoading || queryMutation.isPending ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-4 bg-[var(--bg-hover)] rounded w-3/4" />
              <div className="h-4 bg-[var(--bg-hover)] rounded w-1/2" />
              <div className="h-4 bg-[var(--bg-hover)] rounded w-full" />
              <div className="h-4 bg-[var(--bg-hover)] rounded w-2/3" />
            </div>
          ) : !rutData ? (
            <div className="flex flex-col items-center justify-center h-[200px] text-center text-[var(--text-muted)]">
              <div className="text-5xl border border-[var(--border-subtle)] rounded-full w-20 h-20 flex items-center justify-center mb-4 bg-[var(--bg-surface)]">
                🏛️
              </div>
              <p className="text-sm">Inicia sesión y extrae<br/>los datos para ver el RUT aquí</p>
            </div>
          ) : (
            <div className="space-y-4 animate-fade-in">
              <div className="flex justify-between items-center pb-3 border-b border-[var(--border-subtle)]">
                <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Razón Social</span>
                <span className="text-sm font-bold text-[var(--text-primary)] text-right pl-4">{rutData.razonSocial}</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-[var(--border-subtle)]">
                <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">NIT</span>
                <span className="text-sm font-mono font-medium text-[var(--text-primary)] bg-[var(--bg-hover)] px-2 py-0.5 rounded">{rutData.nit}</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-[var(--border-subtle)]">
                <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Estado RUT</span>
                <span className={`px-2 py-1 rounded text-xs font-bold ${rutData.estadoRut.toLowerCase().includes('activo') ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
                  {rutData.estadoRut}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-[var(--border-subtle)]">
                <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Tipo de Entidad</span>
                <span className="text-sm text-[var(--text-secondary)]">{rutData.tipoEntidad}</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-[var(--border-subtle)]">
                <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Municipio</span>
                <span className="text-sm text-[var(--text-secondary)]">{rutData.municipio}</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider block mb-2">Actividades Económicas</span>
                <div className="flex flex-col gap-1.5">
                  {(rutData.actividadesEconomicas || []).map((act: string, i: number) => (
                    <div key={i} className="text-xs text-[var(--text-secondary)] bg-[var(--bg-hover)] px-3 py-2 rounded-lg border border-[var(--border-subtle)]">
                      {act}
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="pt-4 text-[10px] text-[var(--text-muted)] text-right">
                Última consulta: {new Date(rutData.fechaConsulta).toLocaleString('es-CO')}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Warning */}
      <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 text-xs text-[var(--text-secondary)] flex items-start gap-3">
        <span className="text-lg leading-none">⚖️</span>
        <p>
          <strong>Aviso legal:</strong> Esta herramienta accede únicamente a información de carácter <strong>público</strong> disponible en el portal MUISCA de la DIAN. 
          El uso debe realizarse conforme a la normativa vigente de protección de datos personales (Ley 1581 de 2012).
        </p>
      </div>
    </div>
  );
}
