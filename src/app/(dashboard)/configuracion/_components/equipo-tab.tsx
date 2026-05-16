'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { useMembers, useInviteMember, useUpdateRole, useDeactivateMember, useReactivateMember, useRemoveMember } from '@/hooks/use-tenants';
import { LoadingCard } from './shared/loading-card';
import { RoleBadge } from './shared/role-badge';
import { StatusBadge } from './shared/status-badge';
import { PlusIcon, DotsIcon } from './shared/icons';
import { getInitials } from './shared/field';

export function EquipoTab({ currentUserId }: { currentUserId: string }) {
  const { data, isLoading } = useMembers();
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [actionMenu, setActionMenu] = useState<string | null>(null);
  const updateRole = useUpdateRole();
  const deactivate = useDeactivateMember();
  const reactivate = useReactivateMember();
  const remove = useRemoveMember();
  const members = data?.members ?? [];

  const handleRoleChange = (memberId: string, role: 'ADMIN' | 'OPERATOR' | 'VIEWER') => {
    updateRole.mutate({ memberId, role }); setActionMenu(null);
  };
  const handleDeactivate = (memberId: string) => {
    deactivate.mutate(memberId); setActionMenu(null);
  };
  const handleReactivate = (memberId: string) => {
    reactivate.mutate(memberId); setActionMenu(null);
  };
  const handleRemove = (memberId: string, name: string) => {
    if (confirm(`¿Estás seguro de eliminar permanentemente a ${name}? Esta acción no se puede deshacer.`)) {
      remove.mutate(memberId);
    }
    setActionMenu(null);
  };

  if (isLoading) return <LoadingCard />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-[var(--text-primary)]">Miembros del equipo</h3>
          <p className="text-sm text-[var(--text-muted)]">{members.length} miembro{members.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowInviteModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white text-sm rounded-lg font-medium transition-colors shadow-md">
          <PlusIcon className="w-4 h-4" /> Invitar miembro
        </button>
      </div>

      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-sm">
        <div className="w-full">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)]">
                <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Miembro</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Rol</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Estado</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Fecha</th>
                <th className="text-right px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id} className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--bg-hover)] transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[var(--brand-500)] to-[var(--brand-700)] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                        {getInitials(m.fullName || m.email)}
                      </div>
                      <div>
                        <div className="font-medium text-[var(--text-primary)]">
                          {m.fullName || 'Sin nombre'}
                          {m.id === currentUserId && (
                            <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-[var(--brand-600)]/20 text-[var(--brand-400)]">Tú</span>
                          )}
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">{m.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5"><RoleBadge role={m.role} /></td>
                  <td className="px-5 py-3.5"><StatusBadge isActive={m.isActive} invitedAt={m.invitedAt} /></td>
                  <td className="px-5 py-3.5 text-xs text-[var(--text-muted)]">
                    {new Date(m.createdAt).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-5 py-3.5 text-right relative">
                    {m.id !== currentUserId && (
                      <div className="relative inline-block">
                        <button onClick={() => setActionMenu(actionMenu === m.id ? null : m.id)}
                          className="p-1.5 rounded-lg hover:bg-[var(--bg-surface)] transition-colors text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                          <DotsIcon className="w-4 h-4" />
                        </button>
                        {actionMenu === m.id && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setActionMenu(null)} />
                            <div className="absolute right-0 top-full mt-1 z-50 w-52 bg-[var(--bg-card)] border border-[var(--border-default)] rounded-xl shadow-xl py-1.5 animate-fade-in">
                              <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-semibold">Cambiar rol</div>
                              {(['ADMIN', 'OPERATOR', 'VIEWER'] as const).map((role) => (
                                <button key={role} disabled={m.role === role} onClick={() => handleRoleChange(m.id, role)}
                                  className="w-full text-left px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center gap-2">
                                  <RoleBadge role={role} />
                                  {m.role === role && <span className="text-[10px] text-[var(--text-muted)]">actual</span>}
                                </button>
                              ))}
                              <div className="border-t border-[var(--border-subtle)] my-1.5" />
                              {m.isActive ? (
                                <button onClick={() => handleDeactivate(m.id)} className="w-full text-left px-3 py-2 text-sm text-amber-400 hover:bg-amber-500/10 transition-colors">⏸ Desactivar</button>
                              ) : (
                                <button onClick={() => handleReactivate(m.id)} className="w-full text-left px-3 py-2 text-sm text-emerald-400 hover:bg-emerald-500/10 transition-colors">▶ Reactivar</button>
                              )}
                              <button onClick={() => handleRemove(m.id, m.fullName || m.email)} className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors">🗑 Eliminar permanentemente</button>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {members.length === 0 && (
                <tr><td colSpan={5} className="text-center py-12 text-[var(--text-muted)]">No hay miembros registrados</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showInviteModal && <InviteModal onClose={() => setShowInviteModal(false)} />}
    </div>
  );
}

function InviteModal({ onClose }: { onClose: () => void }) {
  const invite = useInviteMember();
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'OPERATOR' | 'VIEWER'>('OPERATOR');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !fullName) { toast.error('Todos los campos son requeridos'); return; }
    invite.mutate({ email, fullName, role }, { onSuccess: () => onClose() });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="bg-[var(--bg-card)] border border-[var(--border-default)] rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1">Invitar miembro</h3>
        <p className="text-sm text-[var(--text-muted)] mb-6">El nuevo miembro recibirá un correo para crear su contraseña</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Nombre completo</label>
            <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Ej: Pedro Martínez" autoFocus
              className="w-full px-3 py-2.5 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)] placeholder:text-[var(--text-muted)]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Correo electrónico</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="pedro@empresa.com"
              className="w-full px-3 py-2.5 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)] placeholder:text-[var(--text-muted)]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Rol</label>
            <div className="grid grid-cols-2 gap-2">
              {(['OPERATOR', 'VIEWER'] as const).map((r) => (
                <button key={r} type="button" onClick={() => setRole(r)}
                  className={`px-3 py-3 rounded-lg border text-sm font-medium transition-all ${role === r ? 'border-[var(--brand-500)] bg-[var(--brand-600)]/15 text-[var(--brand-400)]' : 'border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'}`}>
                  <div className="font-semibold">{r === 'OPERATOR' ? 'Operador' : 'Visor'}</div>
                  <div className="text-[10px] mt-0.5 opacity-70">{r === 'OPERATOR' ? 'Crear y editar operaciones' : 'Solo lectura'}</div>
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] text-sm rounded-lg font-medium transition-colors">Cancelar</button>
            <button type="submit" disabled={invite.isPending} className="flex-1 px-4 py-2.5 bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white text-sm rounded-lg font-medium transition-colors disabled:opacity-50 shadow-md">
              {invite.isPending ? 'Enviando...' : 'Enviar invitación'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
