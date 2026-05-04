import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import {
  GetTicketHistoryRequest,
  GetTicketHistoryResponse,
  ExportTicketHistoryRequest,
} from '@/types/tickets';

const BASE = '/api/v1/tickets';

class TicketActivityLogApi {
  async getTicketHistory(request: GetTicketHistoryRequest): Promise<GetTicketHistoryResponse> {
    const params: Record<string, string> = {};
    if (request.page !== undefined) params.page = request.page.toString();
    if (request.pageSize !== undefined) params.pageSize = request.pageSize.toString();
    if (request.timezoneOffsetMinutes !== undefined) params.timezoneOffsetMinutes = request.timezoneOffsetMinutes.toString();
    if (request.sortDescending !== undefined) params.sortDescending = request.sortDescending.toString();
    if (request.searchTerm) params.searchTerm = request.searchTerm;
    if (request.categoryFilter) params.categoryFilter = request.categoryFilter;
    if (request.sortBy) params.sortBy = request.sortBy;

    return handleApiCall<GetTicketHistoryResponse>(() =>
      apiClient.get(`${BASE}/${request.ticketId}/history`, { params })
    );
  }

  /** Returns a Blob — bypasses handleApiCall to preserve the binary response. */
  async exportTicketHistory(request: ExportTicketHistoryRequest): Promise<Blob> {
    const params: Record<string, string> = {};
    if (request.searchTerm) params.searchTerm = request.searchTerm;
    if (request.categoryFilter) params.categoryFilter = request.categoryFilter;
    if (request.timezoneOffsetMinutes !== undefined) params.timezoneOffsetMinutes = request.timezoneOffsetMinutes.toString();

    const response = await apiClient.get(`${BASE}/${request.ticketId}/history/export`, {
      params,
      responseType: 'blob',
    });
    return response.data;
  }
}

export const ticketActivityLogApi = new TicketActivityLogApi();
