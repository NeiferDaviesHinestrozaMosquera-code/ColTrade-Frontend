'use client';

interface Props {
  documents: { name: string; entity: string }[];
  docStatus: Record<string, boolean>;
  alliedEntities: string[];
  toggleDoc: (name: string) => void;
}

export function ExStepDocuments({ documents, docStatus, alliedEntities, toggleDoc }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Documentos requeridos</h2>
        <p className="text-sm text-[var(--text-secondary)]">ColTrade ha identificado los documentos necesarios para tu operación.</p>
      </div>

      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
        {documents.map((doc, idx) => (
          <div key={doc.name}
            className={`doc-checklist-item ${idx !== documents.length - 1 ? 'border-b border-[var(--border-subtle)]' : ''}`}>
            <div className="flex items-center gap-3 flex-1">
              <button onClick={() => toggleDoc(doc.name)}
                className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                  docStatus[doc.name] ? 'bg-[var(--success)] text-white' : 'border-2 border-[var(--border-default)] text-transparent'
                }`}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </button>
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{doc.name}</p>
                <p className="text-xs text-[var(--text-muted)]">ENTIDAD: {doc.entity}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {docStatus[doc.name] ? (
                <span className="text-[var(--text-muted)]">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                  </svg>
                </span>
              ) : (
                <button className="px-3 py-1.5 text-xs font-semibold bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white rounded-lg transition-colors">SUBIR</button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Allied entities */}
      <div className="flex items-center gap-3 px-4 py-3 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
        <span className="text-lg">🏛️</span>
        <div>
          <p className="text-xs font-semibold text-[var(--success)] uppercase tracking-wider">Entidades Aliadas</p>
          <p className="text-sm text-[var(--text-secondary)]">{alliedEntities.join(' · ')}</p>
        </div>
      </div>
    </div>
  );
}
