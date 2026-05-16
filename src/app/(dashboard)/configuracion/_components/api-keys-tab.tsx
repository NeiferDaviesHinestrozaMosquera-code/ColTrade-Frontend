'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { useErpApiKeys, useCreateApiKey, useRevokeApiKey, useReactivateApiKey, useDeleteApiKey } from '@/hooks/use-erp-api-keys';
import { LoadingCard } from './shared/loading-card';
import { PlusIcon, DotsIcon, KeyIcon } from './shared/icons';

export function ApiKeysTab() {
  const { data, isLoading } = useErpApiKeys();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [actionMenu, setActionMenu] = useState<string | null>(null);
  const revokeKey = useRevokeApiKey();
  const reactivateKey = useReactivateApiKey();
  const removeKey = useDeleteApiKey();
  const keys = data?.keys ?? [];

  const handleRevoke = (id: string) => { revokeKey.mutate(id); setActionMenu(null); };
  const handleReactivate = (id: string) => { reactivateKey.mutate(id); setActionMenu(null); };
  const handleDelete = (id: string, name: string) => {
    if (confirm(`¿Eliminar permanentemente la API Key "${name}"? Esta acción no se puede deshacer.`)) { removeKey.mutate(id); }
    setActionMenu(null);
  };

  if (isLoading) return <LoadingCard />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-[var(--text-primary)]">API Keys para Integración ERP</h3>
          <p className="text-sm text-[var(--text-muted)]">Genera claves para que tus sistemas externos se conecten a ColTrade.</p>
        </div>
        <button onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white text-sm rounded-lg font-medium transition-colors shadow-md">
          <PlusIcon className="w-4 h-4" /> Nueva API Key
        </button>
      </div>
      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-sm">
        <div className="w-full">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)]">
                <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Nombre</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Prefijo</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Estado</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Último uso</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Creada</th>
                <th className="text-right px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {keys.map((k) => (
                <tr key={k.id} className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--bg-hover)] transition-colors">
                  <td className="px-5 py-3.5"><div className="flex items-center gap-2"><KeyIcon className="w-4 h-4 text-[var(--brand-400)]" /><span className="font-medium text-[var(--text-primary)]">{k.name}</span></div></td>
                  <td className="px-5 py-3.5"><code className="px-2 py-1 rounded bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)] font-mono">{k.keyPrefix}••••••••</code></td>
                  <td className="px-5 py-3.5">
                    {k.isActive
                      ? <span className="inline-block px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">Activa</span>
                      : <span className="inline-block px-2 py-0.5 rounded-md text-xs font-semibold bg-red-500/15 text-red-400 border border-red-500/30">Revocada</span>}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[var(--text-muted)]">{k.lastUsedAt ? new Date(k.lastUsedAt).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Nunca'}</td>
                  <td className="px-5 py-3.5 text-xs text-[var(--text-muted)]">{new Date(k.createdAt).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                  <td className="px-5 py-3.5 text-right relative">
                    <div className="relative inline-block">
                      <button onClick={() => setActionMenu(actionMenu === k.id ? null : k.id)} className="p-1.5 rounded-lg hover:bg-[var(--bg-surface)] transition-colors text-[var(--text-muted)] hover:text-[var(--text-primary)]"><DotsIcon className="w-4 h-4" /></button>
                      {actionMenu === k.id && (<>
                        <div className="fixed inset-0 z-40" onClick={() => setActionMenu(null)} />
                        <div className="absolute right-0 top-full mt-1 z-50 w-48 bg-[var(--bg-card)] border border-[var(--border-default)] rounded-xl shadow-xl py-1.5 animate-fade-in">
                          {k.isActive
                            ? <button onClick={() => handleRevoke(k.id)} className="w-full text-left px-3 py-2 text-sm text-amber-400 hover:bg-amber-500/10 transition-colors">⏸ Revocar</button>
                            : <button onClick={() => handleReactivate(k.id)} className="w-full text-left px-3 py-2 text-sm text-emerald-400 hover:bg-emerald-500/10 transition-colors">▶ Reactivar</button>}
                          <div className="border-t border-[var(--border-subtle)] my-1" />
                          <button onClick={() => handleDelete(k.id, k.name)} className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors">🗑 Eliminar</button>
                        </div>
                      </>)}
                    </div>
                  </td>
                </tr>
              ))}
              {keys.length === 0 && (<tr><td colSpan={6} className="text-center py-12 text-[var(--text-muted)]"><KeyIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />No hay API Keys creadas</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>
      {showCreateModal && <CreateApiKeyModal onClose={() => setShowCreateModal(false)} />}
    </div>
  );
}

function CreateApiKeyModal({ onClose }: { onClose: () => void }) {
  const createKey = useCreateApiKey();
  const [name, setName] = useState('');
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || name.length < 3) { toast.error('El nombre debe tener al menos 3 caracteres'); return; }
    createKey.mutate(name, { onSuccess: (data) => { setCreatedKey(data.rawKey); toast.success(data.message); } });
  };
  const handleCopy = async () => {
    if (!createdKey) return;
    await navigator.clipboard.writeText(createdKey);
    setCopied(true); toast.success('API Key copiada al portapapeles');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in" onClick={createdKey ? undefined : onClose}>
      <div className="bg-[var(--bg-card)] border border-[var(--border-default)] rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6" onClick={(e) => e.stopPropagation()}>
        {!createdKey ? (<>
          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1">Nueva API Key</h3>
          <p className="text-sm text-[var(--text-muted)] mb-6">Asigna un nombre descriptivo para identificar esta clave.</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Nombre</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: ERP Producción" autoFocus
                className="w-full px-3 py-2.5 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)] placeholder:text-[var(--text-muted)]" />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] text-sm rounded-lg font-medium transition-colors">Cancelar</button>
              <button type="submit" disabled={createKey.isPending} className="flex-1 px-4 py-2.5 bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white text-sm rounded-lg font-medium transition-colors disabled:opacity-50 shadow-md">
                {createKey.isPending ? 'Generando...' : 'Generar API Key'}
              </button>
            </div>
          </form>
        </>) : (<>
          <div className="flex items-center gap-2 mb-1"><span className="text-emerald-400 text-xl">✓</span><h3 className="text-lg font-bold text-[var(--text-primary)]">API Key Creada</h3></div>
          <div className="p-3 my-4 bg-amber-500/10 border border-amber-500/30 rounded-lg"><p className="text-xs text-amber-400 font-semibold mb-1">⚠️ Copia esta clave ahora. No se mostrará de nuevo.</p></div>
          <div className="flex items-center gap-2">
            <code className="flex-1 px-3 py-2.5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg text-xs text-[var(--text-primary)] font-mono break-all select-all">{createdKey}</code>
            <button onClick={handleCopy} className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-all shrink-0 ${copied ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white shadow-md'}`}>
              {copied ? '✓ Copiada' : 'Copiar'}
            </button>
          </div>
          <button onClick={onClose} className="w-full mt-4 px-4 py-2.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] text-sm rounded-lg font-medium transition-colors">Cerrar</button>
        </>)}
      </div>
    </div>
  );
}
