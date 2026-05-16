'use client';
import { useState, useCallback, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useDocumentos, useDocumentosStats, useUploadDocumento, useDeleteDocumento } from '@/hooks/use-documents';
import { getDocumentoDownloadUrl } from '@/services/documentos.service';

const CATEGORIES = ['Factura', 'BL', 'Certificado', 'Contrato', 'Pcking_list', 'Otro'];

function formatBytes(bytes: number) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function mimeIcon(mime: string) {
  if (mime.startsWith('image/')) return '🖼️';
  if (mime.includes('pdf')) return '📕';
  if (mime.includes('spreadsheet') || mime.includes('excel') || mime.includes('csv')) return '📊';
  if (mime.includes('word') || mime.includes('document')) return '📄';
  if (mime.includes('zip') || mime.includes('rar') || mime.includes('7z')) return '📦';
  return '📎';
}

export default function DocumentosPage() {
  const { data: session } = useSession();
  const isViewer = (session?.user as any)?.role === 'VIEWER';
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploadCategory, setUploadCategory] = useState('');
  const [uploadDesc, setUploadDesc] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading } = useDocumentos({ search: search || undefined, category: category || undefined, page, limit: 20 });
  const { data: stats } = useDocumentosStats();
  const uploadMutation = useUploadDocumento();
  const deleteMutation = useDeleteDocumento();

  const files = data?.data || [];
  const meta = data?.meta;

  const handleUpload = useCallback(async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    for (let i = 0; i < fileList.length; i++) {
      setUploadProgress(0);
      try {
        await uploadMutation.mutateAsync({
          file: fileList[i],
          options: { category: uploadCategory || undefined, description: uploadDesc || undefined },
          onProgress: (p) => setUploadProgress(p),
        });
      } catch { /* error handled by react-query */ }
    }
    setUploadProgress(null);
    setUploadCategory('');
    setUploadDesc('');
  }, [uploadMutation, uploadCategory, uploadDesc]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleUpload(e.dataTransfer.files);
  }, [handleUpload]);

  const handleDownload = async (id: string) => {
    try {
      const { signedUrl, originalName } = await getDocumentoDownloadUrl(id);
      const a = document.createElement('a');
      a.href = signedUrl;
      a.download = originalName;
      a.target = '_blank';
      a.click();
    } catch { /* silently fail */ }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Documentos</h2>
        <p className="text-sm text-[var(--text-secondary)]">Repositorio centralizado con compresión automática</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="kpi-card kpi-blue">
            <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-semibold">Total archivos</p>
            <p className="text-2xl font-bold text-white mt-1">{stats.totalFiles}</p>
          </div>
          <div className="kpi-card kpi-green">
            <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-semibold">Espacio original</p>
            <p className="text-2xl font-bold text-white mt-1">{formatBytes(stats.totalOriginalSize)}</p>
          </div>
          <div className="kpi-card kpi-purple">
            <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-semibold">Espacio actual</p>
            <p className="text-2xl font-bold text-white mt-1">{formatBytes(stats.totalCompressedSize)}</p>
          </div>
          <div className="kpi-card kpi-amber">
            <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-semibold">Ahorro total</p>
            <p className="text-2xl font-bold text-white mt-1">
              {formatBytes(stats.totalSaved)}
              <span className="text-sm font-normal text-[var(--success)] ml-2">
                {stats.averageCompressionRatio}%
              </span>
            </p>
          </div>
        </div>
      )}

      {/* Upload Zone */}
      {!isViewer && (
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 cursor-pointer ${dragOver
            ? 'border-[var(--brand-500)] bg-[var(--brand-500)]/10 scale-[1.01]'
            : 'border-[var(--border-default)] bg-[var(--bg-card)] hover:border-[var(--brand-400)] hover:bg-[var(--bg-hover)]'
          }`}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => handleUpload(e.target.files)}
        />
        {uploadProgress !== null ? (
          <div className="space-y-3">
            <p className="text-sm font-medium text-[var(--text-primary)]">Subiendo y comprimiendo...</p>
            <div className="w-full max-w-xs mx-auto bg-[var(--bg-surface)] h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-[var(--brand-500)] to-[var(--brand-400)] h-full rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-xs text-[var(--text-muted)]">{uploadProgress}%</p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-4xl">📁</div>
            <p className="text-sm font-medium text-[var(--text-primary)]">Arrastra archivos aquí o haz clic para seleccionar</p>
            <p className="text-xs text-[var(--text-muted)]">Máximo 50 MB por archivo • Compresión automática</p>
          </div>
        )}

        {/* Upload options inline */}
        {uploadProgress === null && (
          <div className="flex flex-wrap items-center justify-center gap-3 mt-4" onClick={(e) => e.stopPropagation()}>
            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value)}
              className="px-3 py-1.5 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-xs text-[var(--text-primary)] outline-none"
            >
              <option value="">Sin categoría</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input
              type="text"
              placeholder="Descripción (opcional)"
              value={uploadDesc}
              onChange={(e) => setUploadDesc(e.target.value)}
              className="px-3 py-1.5 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-xs text-[var(--text-primary)] outline-none w-48"
            />
          </div>
        )}
      </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 bg-[var(--bg-card)] p-4 rounded-xl border border-[var(--border-subtle)]">
        <input
          type="text"
          placeholder="Buscar por nombre..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)] w-60"
        />
        <select
          value={category}
          onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          className="px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)]"
        >
          <option value="">Todas las categorías</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        {(search || category) && (
          <button onClick={() => { setSearch(''); setCategory(''); setPage(1); }} className="text-xs text-[var(--text-muted)] hover:text-white transition-colors ml-auto">
            ✕ Limpiar
          </button>
        )}
      </div>

      {/* Files Table */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-[var(--bg-surface)] text-[var(--text-secondary)] border-b border-[var(--border-subtle)]">
              <tr>
                <th className="px-5 py-4 font-medium">Archivo</th>
                <th className="px-5 py-4 font-medium">Categoría</th>
                <th className="px-5 py-4 font-medium">Original</th>
                <th className="px-5 py-4 font-medium">Comprimido</th>
                <th className="px-5 py-4 font-medium">Ahorro</th>
                <th className="px-5 py-4 font-medium">Tipo</th>
                <th className="px-5 py-4 font-medium">Fecha</th>
                <th className="px-5 py-4 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(8)].map((_, j) => (
                      <td key={j} className="px-5 py-4"><div className="h-4 bg-[var(--bg-hover)] rounded animate-pulse w-20" /></td>
                    ))}
                  </tr>
                ))
              ) : files.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-[var(--text-muted)]">
                    No se encontraron documentos.
                  </td>
                </tr>
              ) : (
                files.map((f) => (
                  <tr key={f.id} className="hover:bg-[var(--bg-hover)] transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{mimeIcon(f.mimeType)}</span>
                        <div>
                          <p className="font-medium text-white truncate max-w-[200px]">{f.originalName}</p>
                          {f.description && <p className="text-[10px] text-[var(--text-muted)] truncate max-w-[200px]">{f.description}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      {f.category ? (
                        <span className="px-2 py-1 rounded text-[10px] font-semibold uppercase bg-[var(--brand-500)]/10 text-[var(--brand-400)] border border-[var(--brand-500)]/20">
                          {f.category}
                        </span>
                      ) : (
                        <span className="text-[var(--text-muted)] text-xs">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-[var(--text-secondary)]">{formatBytes(f.originalSize)}</td>
                    <td className="px-5 py-4 text-[var(--text-secondary)]">{formatBytes(f.compressedSize)}</td>
                    <td className="px-5 py-4">
                      {f.compressionRatio > 0 ? (
                        <span className="px-2 py-1 rounded text-xs font-bold bg-[var(--success)]/10 text-[var(--success)]">
                          ↓ {f.compressionRatio}%
                        </span>
                      ) : (
                        <span className="text-xs text-[var(--text-muted)]">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-[10px] uppercase font-semibold text-[var(--text-muted)] tracking-wider">
                        {f.compressionType}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-[var(--text-muted)]">
                      {new Date(f.createdAt).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleDownload(f.id)}
                          className="p-2 rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-[var(--brand-400)] transition-colors"
                          title="Descargar"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                        </button>
                        {!isViewer && (
                        <button
                          onClick={() => { if (confirm('¿Eliminar este archivo?')) deleteMutation.mutate(f.id); }}
                          className="p-2 rounded-lg hover:bg-red-500/10 text-[var(--text-secondary)] hover:text-red-400 transition-colors"
                          title="Eliminar"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" /></svg>
                        </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <p className="text-xs text-[var(--text-muted)]">
              Página {meta.page} de {meta.totalPages} ({meta.total} archivos)
            </p>
            <div className="flex gap-1">
              <button
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
                className="px-3 py-1.5 text-xs rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] disabled:opacity-30 transition-colors"
              >
                ← Anterior
              </button>
              <button
                disabled={page >= meta.totalPages}
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1.5 text-xs rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] disabled:opacity-30 transition-colors"
              >
                Siguiente →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
