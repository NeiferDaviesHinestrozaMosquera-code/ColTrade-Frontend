'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import {
  useMembers,
  useInviteMember,
  useUpdateRole,
  useDeactivateMember,
  useReactivateMember,
  useRemoveMember,
} from '@/hooks/use-tenants';
import { getUserInitials } from '@/lib/utils';
import type { TenantMember } from '@/services/tenants.service';

export default function UsuariosPage() {
  const { data: session } = useSession();
  const isAdmin = (session?.user as any)?.role === 'ADMIN';
  const currentUserId = session?.user?.id ?? '';

  const { data: members, isLoading } = useMembers();
  const [showInviteModal, setShowInviteModal] = useState(false);

  const updateRole = useUpdateRole();
  const deactivateMember = useDeactivateMember();
  const reactivateMember = useReactivateMember();
  const removeMember = useRemoveMember();

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Acceso Denegado</h2>
        <p className="text-[var(--text-secondary)] mt-2">No tienes permisos para ver esta página.</p>
      </div>
    );
  }

  const handleUpdateRole = (id: string, newRole: 'ADMIN' | 'OPERATOR' | 'VIEWER') => {
    if (confirm(`¿Cambiar rol a ${newRole}?`)) {
      updateRole.mutate({ memberId: id, role: newRole });
    }
  };

  const handleDeactivate = (id: string) => {
    if (confirm('¿Desactivar este usuario? No podrá iniciar sesión.')) {
      deactivateMember.mutate(id);
    }
  };

  const handleReactivate = (id: string) => {
    reactivateMember.mutate(id);
  };

  const handleRemove = (id: string) => {
    if (confirm('¿Eliminar permanentemente a este usuario del tenant? Esta acción no se puede deshacer.')) {
      removeMember.mutate(id);
    }
  };

  const allMembers = members?.members ?? [];
  const activeMembers = allMembers.filter((m: TenantMember) => m.isActive);

  return (
    <div className="space-y-6 animate-fade-in max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Gestión de Usuarios</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Administra los miembros de tu empresa, sus roles y accesos
          </p>
        </div>
        <button
          onClick={() => setShowInviteModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white text-sm rounded-lg font-medium transition-colors shadow-md"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/>
          </svg>
          Invitar Usuario
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-[var(--text-primary)]">{allMembers.length}</div>
          <div className="text-xs text-[var(--text-muted)] mt-1">Total Miembros</div>
        </div>
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-[var(--text-primary)]">{activeMembers.length}</div>
          <div className="text-xs text-[var(--text-muted)] mt-1">Activos</div>
        </div>
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-[var(--text-primary)]">{allMembers.filter((m) => m.role === 'ADMIN').length}</div>
          <div className="text-xs text-[var(--text-muted)] mt-1">Administradores</div>
        </div>
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-[var(--text-primary)]">{allMembers.length - activeMembers.length}</div>
          <div className="text-xs text-[var(--text-muted)] mt-1">Inactivos</div>
        </div>
      </div>

      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="p-12 text-center text-[var(--text-muted)] flex items-center justify-center gap-3">
            <div className="w-5 h-5 border-2 border-[var(--brand-500)] border-t-transparent rounded-full animate-spin" />
            Cargando usuarios...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Usuario</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Rol</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Estado</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Fecha Ingreso</th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {allMembers.map((member) => {
                  const isMe = member.email === session?.user?.email;
                  return (
                    <tr key={member.id} className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--bg-hover)] transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {member.avatarUrl ? (
                            <img src={member.avatarUrl} alt="Avatar" className="w-8 h-8 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] object-cover" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--brand-500)] to-[var(--brand-700)] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                              {getUserInitials(member.fullName || member.email)}
                            </div>
                          )}
                          <div>
                            <div className="font-medium text-[var(--text-primary)] flex items-center gap-2">
                              {member.fullName || 'Usuario Invitado'}
                              {isMe && <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-[var(--brand-500)]/10 text-[var(--brand-400)] font-semibold">Tú</span>}
                            </div>
                            <div className="text-xs text-[var(--text-muted)]">{member.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-semibold border ${
                          member.role === 'ADMIN'
                            ? 'bg-purple-500/10 text-purple-400 border-purple-500/30'
                            : member.role === 'VIEWER'
                              ? 'bg-sky-500/10 text-sky-400 border-sky-500/30'
                              : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-default)]'
                        }`}>
                          {member.role === 'ADMIN' ? 'Administrador' : member.role === 'OPERATOR' ? 'Operador' : 'Visualizador'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        {member.isActive ? (
                          <span className="inline-block px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">Activo</span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded-md text-xs font-semibold bg-red-500/15 text-red-400 border border-red-500/30">Inactivo</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[var(--text-muted)]">
                        {new Date(member.createdAt).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {!isMe && (
                          <ActionMenu
                            member={member}
                            onChangeRole={handleUpdateRole}
                            onDeactivate={handleDeactivate}
                            onReactivate={handleReactivate}
                            onRemove={handleRemove}
                          />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showInviteModal && <InviteModal onClose={() => setShowInviteModal(false)} />}
    </div>
  );
}

function InviteModal({ onClose }: { onClose: () => void }) {
  const inviteMember = useInviteMember();
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'ADMIN' | 'OPERATOR' | 'VIEWER'>('OPERATOR');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !fullName) return;
    inviteMember.mutate(
      { email, fullName, role },
      { onSuccess: () => onClose() }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">Invitar Nuevo Usuario</h3>
          <button onClick={onClose} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Nombre completo</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2.5 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)]"
              placeholder="Ej: Juan Pérez"
              required
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Correo electrónico</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)]"
              placeholder="ejemplo@empresa.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Rol</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
              className="w-full px-3 py-2.5 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)]"
            >
              <option value="OPERATOR" className="bg-[var(--bg-card)]">Operador (Crear y gestionar operaciones)</option>
              <option value="VIEWER" className="bg-[var(--bg-card)]">Visualizador (Solo lectura)</option>
              <option value="ADMIN" className="bg-[var(--bg-card)]">Administrador (Acceso total)</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] text-sm rounded-lg font-medium transition-colors">Cancelar</button>
            <button type="submit" disabled={inviteMember.isPending} className="flex-1 px-4 py-2.5 bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white text-sm rounded-lg font-medium transition-colors disabled:opacity-50 shadow-md">
              {inviteMember.isPending ? 'Enviando...' : 'Enviar Invitación'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   ACTION MENU (Portal-based dropdown for table rows)
   ══════════════════════════════════════════════════════════════════════════ */

function ActionMenu({
  member,
  onChangeRole,
  onDeactivate,
  onReactivate,
  onRemove,
}: {
  member: TenantMember;
  onChangeRole: (id: string, role: 'ADMIN' | 'OPERATOR' | 'VIEWER') => void;
  onDeactivate: (id: string) => void;
  onReactivate: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  const updatePosition = useCallback(() => {
    if (btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      setPos({ top: rect.bottom + 4, left: rect.right - 192 });
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePosition();
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node) &&
          btnRef.current && !btnRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('scroll', () => setOpen(false), true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', () => setOpen(false), true);
    };
  }, [open, updatePosition]);

  const act = (e: React.PointerEvent, fn: () => void) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen(false);
    // Use a small timeout so the confirm dialog doesn't block the React state update
    setTimeout(fn, 10);
  };

  return (
    <>
      <button
        type="button"
        ref={btnRef}
        onClick={(e) => { e.stopPropagation(); setOpen(!open); }}
        className="p-1.5 rounded-lg hover:bg-[var(--bg-surface)] transition-colors text-[var(--text-muted)] hover:text-[var(--text-primary)] outline-none relative z-10"
      >
        <svg className="w-4 h-4 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" />
        </svg>
      </button>
      
      {open && createPortal(
        <div
          ref={menuRef}
          className="fixed z-[9999] w-48 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xl py-1.5 animate-fade-in"
          style={{ top: pos.top, left: pos.left }}
          onClick={(e) => e.stopPropagation()}
        >
          {member.role !== 'ADMIN' && (
            <button onPointerDown={(e) => act(e, () => onChangeRole(member.id, 'ADMIN'))} className="w-full text-left px-3 py-2 text-sm text-purple-400 hover:bg-purple-500/10 transition-colors">
              👑 Hacer Administrador
            </button>
          )}
          {member.role !== 'OPERATOR' && (
            <button onPointerDown={(e) => act(e, () => onChangeRole(member.id, 'OPERATOR'))} className="w-full text-left px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-colors">
              ⚙️ Hacer Operador
            </button>
          )}
          {member.role !== 'VIEWER' && (
            <button onPointerDown={(e) => act(e, () => onChangeRole(member.id, 'VIEWER'))} className="w-full text-left px-3 py-2 text-sm text-sky-400 hover:bg-sky-500/10 transition-colors">
              👁 Hacer Visualizador
            </button>
          )}
          <div className="border-t border-[var(--border-subtle)] my-1" />
          {member.isActive ? (
            <button onPointerDown={(e) => act(e, () => onDeactivate(member.id))} className="w-full text-left px-3 py-2 text-sm text-amber-400 hover:bg-amber-500/10 transition-colors">
              ⏸ Desactivar
            </button>
          ) : (
            <button onPointerDown={(e) => act(e, () => onReactivate(member.id))} className="w-full text-left px-3 py-2 text-sm text-emerald-400 hover:bg-emerald-500/10 transition-colors">
              ▶ Reactivar
            </button>
          )}
          <div className="border-t border-[var(--border-subtle)] my-1" />
          <button onPointerDown={(e) => act(e, () => onRemove(member.id))} className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors">
            🗑 Eliminar
          </button>
        </div>,
        document.body
      )}
    </>
  );
}
