'use client';
import { useState, useEffect } from 'react';
import { useTenantInfo, useUpdateTenant } from '@/hooks/use-tenants';
import { LoadingCard } from './shared/loading-card';
import { Field } from './shared/field';

export function EmpresaTab() {
  const { data: tenant, isLoading } = useTenantInfo();
  const updateTenant = useUpdateTenant();
  const [name, setName] = useState('');
  const [nit, setNit] = useState('');

  useEffect(() => {
    if (tenant) {
      setName(tenant.name || '');
      setNit(tenant.nit || '');
    }
  }, [tenant]);

  const handleSave = () => {
    updateTenant.mutate({ name, nit });
  };

  if (isLoading) return <LoadingCard />;

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-6 shadow-sm max-w-lg">
      <h3 className="text-lg font-bold text-[var(--text-primary)] mb-5">Empresa (Tenant)</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Razón social</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)]" />
        </div>
        <div>
          <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">NIT</label>
          <input type="text" value={nit} onChange={(e) => setNit(e.target.value)}
            className="w-full px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)]" />
        </div>
        <Field label="Plan activo" defaultValue={tenant?.planTier || 'FREE'} disabled />
        <div className="flex items-center gap-3 text-xs text-[var(--text-muted)] mt-2">
          <span>👥 {tenant?._count?.users ?? 0} miembros</span>
          <span>📦 {tenant?._count?.operations ?? 0} operaciones</span>
        </div>
        <button onClick={handleSave} disabled={updateTenant.isPending}
          className="mt-4 px-5 py-2.5 bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white text-sm rounded-lg font-medium transition-colors disabled:opacity-50">
          {updateTenant.isPending ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </div>
    </div>
  );
}
