'use client';

export function RoleBadge({ role }: { role: string }) {
  const styles: Record<string, string> = {
    ADMIN: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
    OPERATOR: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    VIEWER: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
  };
  const labels: Record<string, string> = {
    ADMIN: 'Admin',
    OPERATOR: 'Operador',
    VIEWER: 'Visor',
  };
  return (
    <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-semibold border ${styles[role] ?? styles.VIEWER}`}>
      {labels[role] ?? role}
    </span>
  );
}
