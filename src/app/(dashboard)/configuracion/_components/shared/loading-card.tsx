'use client';

export function LoadingCard() {
  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-12 shadow-sm flex items-center justify-center">
      <div className="flex items-center gap-3 text-[var(--text-muted)]">
        <div className="w-5 h-5 border-2 border-[var(--brand-500)] border-t-transparent rounded-full animate-spin" />
        <span className="text-sm">Cargando...</span>
      </div>
    </div>
  );
}
