'use client';

export function StatusBadge({ isActive, invitedAt }: { isActive: boolean; invitedAt: string | null }) {
  if (!isActive) {
    return <span className="inline-block px-2 py-0.5 rounded-md text-xs font-semibold bg-red-500/15 text-red-400 border border-red-500/30">Inactivo</span>;
  }
  if (invitedAt) {
    return <span className="inline-block px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">Activo</span>;
  }
  return <span className="inline-block px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">Activo</span>;
}
