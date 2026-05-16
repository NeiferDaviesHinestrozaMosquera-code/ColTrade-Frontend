'use client';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { createTicket } from '@/services/support.service';
import { toast } from 'sonner';
import { Bug, X, Loader2, Info } from 'lucide-react';
import type { TicketPriority } from '@/types/support.types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function ReportBugModal({ isOpen, onClose }: Props) {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<'Falla Técnica' | 'Dato Desactualizado' | 'Sugerencia'>('Falla Técnica');
  const [description, setDescription] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      toast.error('Por favor, describe el problema.');
      return;
    }

    setLoading(true);
    try {
      // Clean Context Tracking: Capture the exact URL where the user is
      const currentUrl = typeof window !== 'undefined' ? window.location.pathname : 'Desconocida';
      
      const title = `[${type}] Reporte desde ${currentUrl}`;
      const fullDescription = `${description}\n\n--- Contexto Automático ---\nRuta: ${currentUrl}\nNavegador: ${navigator.userAgent}`;
      
      let priority: TicketPriority = 'MEDIUM';
      if (type === 'Falla Técnica') priority = 'HIGH';
      if (type === 'Dato Desactualizado') priority = 'MEDIUM';

      await createTicket({ title, description: fullDescription, priority });
      
      toast.success('¡Reporte enviado! Gracias por ayudarnos a mejorar.');
      setDescription('');
      onClose();
    } catch (error) {
      toast.error('Error al enviar el reporte. Intenta de nuevo más tarde.');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-[var(--bg-card)] border border-[var(--border-strong)] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden relative">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Bug className="w-4 h-4" />
            </div>
            Reportar un Problema
          </h2>
          <button onClick={onClose} className="p-1.5 text-[var(--text-muted)] hover:text-white rounded-lg hover:bg-[var(--bg-hover)] transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">¿Qué encontraste?</label>
            <div className="grid grid-cols-3 gap-2">
              {['Falla Técnica', 'Dato Desactualizado', 'Sugerencia'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setType(opt as any)}
                  className={`py-2 px-1 text-[11px] font-medium rounded-lg border transition-all text-center ${
                    type === opt 
                      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300' 
                      : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-muted)] hover:border-[var(--border-default)]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Descripción</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej: Al calcular los impuestos de China a Colombia, el IVA se muestra en 0..."
              className="w-full h-28 bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg p-3 text-sm text-[var(--text-primary)] outline-none focus:border-indigo-500 resize-none transition-colors"
            />
          </div>

          <div className="flex items-start gap-2 bg-blue-500/10 border border-blue-500/20 rounded-lg p-3">
            <Info className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
            <p className="text-[10px] text-blue-300/80 leading-relaxed">
              Enviaremos de forma automática la pantalla exacta donde estás para ayudar a los desarrolladores a diagnosticar el problema más rápido.
            </p>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-white transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-50"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {loading ? 'Enviando...' : 'Enviar Reporte'}
            </button>
          </div>
        </form>

      </div>
    </div>,
    document.body
  );
}
