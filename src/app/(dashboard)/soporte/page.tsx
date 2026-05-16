'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import {
  getTickets,
  createTicket,
  getTicketById,
  addMessage,
  updateTicketStatus,
} from '@/services/support.service';
import type { SupportTicket, TicketMessage, TicketPriority, TicketStatus } from '@/types/support.types';

export default function SoportePage() {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id ?? '';
  const isAdmin = session?.user?.role === 'ADMIN';
  const isViewer = (session?.user as any)?.role === 'VIEWER';

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const data = await getTickets();
      setTickets(data.tickets ?? (Array.isArray(data) ? data : []));
    } catch {
      toast.error('Error al cargar tickets');
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line
  useEffect(() => { fetchTickets(); }, []);

  const openDetail = async (ticketId: string) => {
    try {
      setDetailLoading(true);
      const ticket = await getTicketById(ticketId);
      setSelectedTicket(ticket);
    } catch {
      toast.error('Error al cargar el ticket');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleBack = () => {
    setSelectedTicket(null);
    fetchTickets();
  };

  if (selectedTicket) {
    return (
      <TicketDetail
        ticket={selectedTicket}
        currentUserId={currentUserId}
        isAdmin={isAdmin}
        onBack={handleBack}
        onRefresh={() => openDetail(selectedTicket.id)}
      />
    );
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Centro de Soporte</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Gestiona tus solicitudes y consultas
          </p>
        </div>
        {!isViewer && (
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white rounded-lg font-medium transition-colors shadow-md"
        >
          <PlusIcon className="w-4 h-4" /> Nuevo Ticket
        </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as TicketStatus[]).map((st) => (
          <div key={st} className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-[var(--text-primary)]">
              {tickets.filter((t) => t.status === st).length}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-1">{statusLabel(st)}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <LoadingState />
      ) : tickets.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <button
              key={ticket.id}
              onClick={() => openDetail(ticket.id)}
              className="w-full text-left bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 hover:border-[var(--brand-500)]/50 transition-all hover:shadow-md group"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <StatusBadge status={ticket.status} />
                  <PriorityBadge priority={ticket.priority} />
                  {(ticket._count?.messages ?? 0) > 0 && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--bg-surface)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
                      💬 {ticket._count?.messages}
                    </span>
                  )}
                </div>
                <span className="text-xs text-[var(--text-muted)]">
                  {new Date(ticket.createdAt).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--brand-400)] transition-colors">
                {ticket.title}
              </h3>
              <p className="text-sm text-[var(--text-secondary)] mt-1 line-clamp-2">{ticket.description}</p>
              {ticket.user && (
                <div className="text-xs text-[var(--text-muted)] mt-2">
                  Por: {ticket.user.fullName || ticket.user.email}
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {detailLoading && (
        <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-[var(--brand-500)] border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {showModal && (
        <CreateTicketModal
          onClose={() => setShowModal(false)}
          onCreated={() => { setShowModal(false); fetchTickets(); }}
        />
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   TICKET DETAIL (Chat View)
   ══════════════════════════════════════════════════════════════════════════ */

function TicketDetail({
  ticket,
  currentUserId,
  isAdmin,
  onBack,
  onRefresh,
}: {
  ticket: SupportTicket;
  currentUserId: string;
  isAdmin: boolean;
  onBack: () => void;
  onRefresh: () => void;
}) {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [statusMenu, setStatusMenu] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const messages = ticket.messages ?? [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    try {
      setSending(true);
      await addMessage(ticket.id, message.trim());
      setMessage('');
      onRefresh();
    } catch {
      toast.error('Error al enviar mensaje');
    } finally {
      setSending(false);
    }
  };

  const handleStatusChange = async (status: TicketStatus) => {
    try {
      const result = await updateTicketStatus(ticket.id, status);
      toast.success(result.message);
      setStatusMenu(false);
      onRefresh();
    } catch {
      toast.error('Error al cambiar estado');
    }
  };

  const isClosed = ticket.status === 'CLOSED';

  return (
    <div className="animate-fade-in max-w-4xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 rounded-lg hover:bg-[var(--bg-surface)] transition-colors text-[var(--text-muted)] hover:text-[var(--text-primary)]">
            <ArrowLeftIcon className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-[var(--text-primary)]">{ticket.title}</h2>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
              <span className="text-xs text-[var(--text-muted)]">
                {ticket.user?.fullName || ticket.user?.email} · {new Date(ticket.createdAt).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        </div>

        {isAdmin && !isClosed && (
          <div className="relative">
            <button
              onClick={() => setStatusMenu(!statusMenu)}
              className="px-3 py-2 text-xs font-medium bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg hover:bg-[var(--bg-hover)] transition-colors text-[var(--text-secondary)]"
            >
              Cambiar estado ▾
            </button>
            {statusMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setStatusMenu(false)} />
                <div className="absolute right-0 top-full mt-1 z-50 w-44 bg-[var(--bg-card)] border border-[var(--border-default)] rounded-xl shadow-xl py-1.5 animate-fade-in">
                  {(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as TicketStatus[])
                    .filter((s) => s !== ticket.status)
                    .map((s) => (
                      <button key={s} onClick={() => handleStatusChange(s)} className="w-full text-left px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-colors">
                        {statusLabel(s)}
                      </button>
                    ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Description */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5">
        <div className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Descripción</div>
        <p className="text-sm text-[var(--text-secondary)] whitespace-pre-wrap">{ticket.description}</p>
      </div>

      {/* Messages Thread */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-[var(--border-subtle)]">
          <span className="text-sm font-semibold text-[var(--text-primary)]">Conversación</span>
          <span className="text-xs text-[var(--text-muted)] ml-2">({messages.length} mensaje{messages.length !== 1 ? 's' : ''})</span>
        </div>

        <div className="p-5 space-y-4 max-h-[400px] overflow-y-auto">
          {messages.length === 0 ? (
            <div className="text-center py-8 text-[var(--text-muted)] text-sm">
              No hay mensajes aún. Envía el primero.
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.userId === currentUserId;
              return (
                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                    msg.isStaff
                      ? 'bg-purple-500/15 border border-purple-500/30'
                      : isMe
                        ? 'bg-[var(--brand-600)]/20 border border-[var(--brand-500)]/30'
                        : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                  }`}>
                    <div className="flex items-center gap-2 mb-1">
                      {msg.isStaff && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400 font-semibold">SOPORTE</span>
                      )}
                      <span className="text-[10px] text-[var(--text-muted)]">
                        {new Date(msg.createdAt).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--text-primary)] whitespace-pre-wrap">{msg.body}</p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        {!isClosed ? (
          <form onSubmit={handleSend} className="border-t border-[var(--border-subtle)] p-4 flex gap-3">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Escribe un mensaje..."
              className="flex-1 px-4 py-2.5 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)] placeholder:text-[var(--text-muted)]"
              disabled={sending}
            />
            <button
              type="submit"
              disabled={sending || !message.trim()}
              className="px-5 py-2.5 bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white text-sm rounded-lg font-medium transition-colors disabled:opacity-50 shadow-md"
            >
              {sending ? '...' : 'Enviar'}
            </button>
          </form>
        ) : (
          <div className="border-t border-[var(--border-subtle)] p-4 text-center text-sm text-[var(--text-muted)]">
            Este ticket está cerrado.
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   CREATE TICKET MODAL
   ══════════════════════════════════════════════════════════════════════════ */

function CreateTicketModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM' as TicketPriority,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) {
      toast.warning('Por favor completa los campos obligatorios');
      return;
    }
    try {
      setSubmitting(true);
      await createTicket(formData);
      toast.success('Ticket creado exitosamente');
      onCreated();
    } catch {
      toast.error('Error al crear el ticket');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">Crear Nuevo Ticket</h3>
          <button onClick={onClose} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Asunto</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2.5 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)] placeholder:text-[var(--text-muted)]"
              placeholder="Ej. Problema con la facturación"
              autoFocus
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Descripción</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full h-32 px-3 py-2.5 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] resize-none outline-none focus:border-[var(--brand-500)] placeholder:text-[var(--text-muted)]"
              placeholder="Describe tu problema con el mayor detalle posible..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Prioridad</label>
            <div className="grid grid-cols-4 gap-2">
              {([
                { v: 'LOW', l: 'Baja', c: 'text-gray-400 border-gray-500/30 bg-gray-500/10' },
                { v: 'MEDIUM', l: 'Media', c: 'text-blue-400 border-blue-500/30 bg-blue-500/10' },
                { v: 'HIGH', l: 'Alta', c: 'text-orange-400 border-orange-500/30 bg-orange-500/10' },
                { v: 'CRITICAL', l: 'Crítica', c: 'text-red-400 border-red-500/30 bg-red-500/10' },
              ] as const).map(({ v, l, c }) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setFormData({ ...formData, priority: v })}
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold transition-all ${
                    formData.priority === v ? c : 'border-[var(--border-default)] text-[var(--text-muted)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] text-sm rounded-lg font-medium transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white text-sm rounded-lg font-medium transition-colors disabled:opacity-50 shadow-md">
              {submitting ? 'Enviando...' : 'Crear Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   SHARED COMPONENTS
   ══════════════════════════════════════════════════════════════════════════ */

function StatusBadge({ status }: { status: TicketStatus }) {
  const styles: Record<string, string> = {
    OPEN: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    IN_PROGRESS: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    RESOLVED: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    CLOSED: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
  };
  return (
    <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold border ${styles[status] ?? styles.OPEN}`}>
      {statusLabel(status)}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: TicketPriority }) {
  const styles: Record<string, string> = {
    LOW: 'text-gray-400',
    MEDIUM: 'text-blue-400',
    HIGH: 'text-orange-400',
    CRITICAL: 'text-red-500 font-bold',
  };
  const labels: Record<string, string> = { LOW: 'Baja', MEDIUM: 'Media', HIGH: 'Alta', CRITICAL: 'Crítica' };
  return <span className={`text-[10px] font-semibold ${styles[priority]}`}>● {labels[priority]}</span>;
}

function statusLabel(s: string) {
  const m: Record<string, string> = { OPEN: 'Abierto', IN_PROGRESS: 'En Progreso', RESOLVED: 'Resuelto', CLOSED: 'Cerrado' };
  return m[s] ?? s;
}

function LoadingState() {
  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-12 flex items-center justify-center">
      <div className="flex items-center gap-3 text-[var(--text-muted)]">
        <div className="w-5 h-5 border-2 border-[var(--brand-500)] border-t-transparent rounded-full animate-spin" />
        <span className="text-sm">Cargando tickets...</span>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-12 text-center">
      <div className="text-4xl mb-3">🎫</div>
      <p className="text-[var(--text-muted)]">No tienes tickets abiertos en este momento.</p>
    </div>
  );
}

/* ── Icons ──────────────────────────────────────────────────────────────── */

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function ArrowLeftIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
    </svg>
  );
}
