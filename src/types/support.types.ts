export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface TicketMessage {
  id: string;
  userId: string;
  body: string;
  isStaff: boolean;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  tenantId: string;
  userId: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    email: string;
    fullName: string | null;
  };
  messages?: TicketMessage[];
  _count?: { messages: number };
}

export interface CreateTicketPayload {
  title: string;
  description: string;
  priority?: TicketPriority;
}
