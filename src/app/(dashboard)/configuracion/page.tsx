'use client';
import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { ProfileTab } from './_components/profile-tab';
import { EmpresaTab } from './_components/empresa-tab';
import { EquipoTab } from './_components/equipo-tab';
import { ApiKeysTab } from './_components/api-keys-tab';
import { AuditoriaTab } from './_components/auditoria-tab';
import type { User } from 'next-auth';

type Tab = 'perfil' | 'empresa' | 'equipo' | 'apikeys' | 'auditoria';

export default function ConfiguracionPage() {
  const { data: session } = useSession();
  const user = session?.user;
  const isAdmin = (user as User & { role?: string })?.role === 'ADMIN';

  const [activeTab, setActiveTab] = useState<Tab>('perfil');

  const tabs: { id: Tab; label: string; adminOnly?: boolean }[] = [
    { id: 'perfil', label: 'Perfil' },
    { id: 'empresa', label: 'Empresa' },
    { id: 'equipo', label: 'Equipo', adminOnly: true },
    { id: 'apikeys', label: 'API Keys', adminOnly: true },
    { id: 'auditoria', label: 'Auditoría', adminOnly: true },
  ];

  return (
    <div className="space-y-6 animate-fade-in w-full">
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Configuración</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Gestiona tu perfil, empresa y equipo de trabajo
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[var(--bg-surface)] p-1 rounded-xl border border-[var(--border-subtle)] w-fit">
        {tabs
          .filter((t) => !t.adminOnly || isAdmin)
          .map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-[var(--brand-600)] text-white shadow-md'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'perfil' && <ProfileTab user={user} />}
      {activeTab === 'empresa' && <EmpresaTab />}
      {activeTab === 'equipo' && isAdmin && <EquipoTab currentUserId={user?.id ?? ''} />}
      {activeTab === 'apikeys' && isAdmin && <ApiKeysTab />}
      {activeTab === 'auditoria' && isAdmin && <AuditoriaTab />}
    </div>
  );
}
