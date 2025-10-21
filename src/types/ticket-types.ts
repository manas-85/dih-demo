// Request DTOs
export interface CreateTicketTypeRequest {
  typeName: string;
  description?: string | null;
  ticketIdPrefix?: string | null;
}

export interface UpdateTicketTypeRequest {
  id: string;
  typeName: string;
  description?: string | null;
  isActive: boolean;
}

// Response DTOs
export interface TicketTypeDto {
  id: string;
  typeName: string;
  description: string | null;
  ticketIdPrefix: string;
  isActive: boolean;
  createdByFullName: string;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateTicketTypeResponse {
  ticketTypeId: string;
  typeName: string;
  description: string | null;
  ticketIdPrefix: string;
  coreFieldsCopied: number;
  nonCoreFieldsCopied: number;
}
