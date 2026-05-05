import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import {
  StatusCategory,
  TicketStatusesByTypeResponse,
  CreateTicketStatusRequest,
  CreateTicketStatusResponse,
  UpdateTicketStatusRequest,
  BulkUpdateStatusesRequest,
  BulkUpdateStatusesResponse,
  ReorderTicketStatusesRequest,
} from '@/types/ticket-types';

const BASE = '/api/v1/tickets';

class TicketStatusesApi {
  async getAllStatusCategories(): Promise<StatusCategory[]> {
    return handleApiCall<StatusCategory[]>(() => apiClient.get(`${BASE}/status-categories`));
  }

  async getTicketStatusesByType(ticketTypeId: string, signal?: AbortSignal): Promise<TicketStatusesByTypeResponse> {
    return handleApiCall<TicketStatusesByTypeResponse>(() =>
      apiClient.get(`${BASE}/types/${ticketTypeId}/statuses`, { signal })
    );
  }

  async createTicketStatus(ticketTypeId: string, request: CreateTicketStatusRequest): Promise<CreateTicketStatusResponse> {
    return handleApiCall<CreateTicketStatusResponse>(() =>
      apiClient.post(`${BASE}/types/${ticketTypeId}/statuses`, request)
    );
  }

  async updateTicketStatus(ticketTypeId: string, statusId: string, request: UpdateTicketStatusRequest): Promise<void> {
    await handleApiCall<void>(() =>
      apiClient.put(`${BASE}/types/${ticketTypeId}/statuses/${statusId}`, request)
    );
  }

  async deleteTicketStatus(ticketTypeId: string, statusId: string): Promise<void> {
    await handleApiCall<void>(() =>
      apiClient.delete(`${BASE}/types/${ticketTypeId}/statuses/${statusId}`)
    );
  }

  async bulkUpdateTicketStatuses(ticketTypeId: string, request: BulkUpdateStatusesRequest): Promise<BulkUpdateStatusesResponse> {
    return handleApiCall<BulkUpdateStatusesResponse>(() =>
      apiClient.patch(`${BASE}/types/${ticketTypeId}/statuses/bulk`, request)
    );
  }

  async reorderTicketStatuses(ticketTypeId: string, request: ReorderTicketStatusesRequest): Promise<void> {
    await handleApiCall<void>(() =>
      apiClient.put(`${BASE}/types/${ticketTypeId}/statuses/reorder`, request)
    );
  }
}

export const ticketStatusesApi = new TicketStatusesApi();
