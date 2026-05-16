import apiClient from '@/lib/axios';
import type { SupportTicket, TicketMessage, CreateTicketPayload, TicketStatus } from '@/types/support.types';

export async function getTickets(): Promise<{ tickets: SupportTicket[]; total: number }> {
  const res = await apiClient.get('/support/tickets');
  return res.data;
}

export async function createTicket(payload: CreateTicketPayload): Promise<SupportTicket> {
  const res = await apiClient.post<SupportTicket>('/support/tickets', payload);
  return res.data;
}

export async function getTicketById(id: string): Promise<SupportTicket> {
  const res = await apiClient.get<SupportTicket>(`/support/tickets/${id}`);
  return res.data;
}

export async function addMessage(ticketId: string, body: string): Promise<TicketMessage> {
  const res = await apiClient.post<TicketMessage>(`/support/tickets/${ticketId}/messages`, { body });
  return res.data;
}

export async function updateTicketStatus(ticketId: string, status: TicketStatus): Promise<{ ticket: SupportTicket; message: string }> {
  const res = await apiClient.patch(`/support/tickets/${ticketId}/status`, { status });
  return res.data;
}
