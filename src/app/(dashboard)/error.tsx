'use client';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex items-center justify-center min-h-[60vh] px-4">
      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-8 shadow-lg max-w-md w-full text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-red-500/10 flex items-center justify-center">
          <svg className="w-7 h-7 text-red-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-[var(--text-primary)]">
          Algo salió mal
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Ocurrió un error inesperado. Puedes intentar recargar esta sección.
        </p>
        {process.env.NODE_ENV === 'development' && (
          <details className="text-left mt-2">
            <summary className="text-xs text-[var(--text-muted)] cursor-pointer hover:text-[var(--text-secondary)]">
              Detalles del error
            </summary>
            <pre className="mt-2 p-3 bg-[var(--bg-surface)] rounded-lg text-xs text-red-400 overflow-auto max-h-40 border border-[var(--border-subtle)]">
              {error.message}
            </pre>
          </details>
        )}
        <button
          onClick={reset}
          className="w-full px-4 py-2.5 bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white text-sm rounded-lg font-medium transition-colors shadow-md"
        >
          Reintentar
        </button>
      </div>
    </div>
  );
}
