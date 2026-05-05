import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import { FilterValuesResponse } from '@/types/common';
import {
  GetTicketsGridRequest,
  GetTicketsGridResponse,
  GetGridFilterOptionsResponse,
  BulkDeleteTicketsRequest,
  BulkDeleteTicketsResponse,
  TicketDetailsResponse,
  TicketSummaryResponse,
  ChangeTicketStatusRequest,
  ChangeTicketStatusResponse,
  TicketTimelineResponse,
  LinkedTicketsResponse,
  CreateTicketLinkRequest,
  CreateTicketLinkResponse,
  BulkCreateTicketLinksRequest,
  BulkCreateTicketLinksResponse,
  BulkDeleteTicketLinksRequest,
  BulkDeleteTicketLinksResponse,
  DeleteTicketLinkResponse,
  GetTicketMediaGridRequest,
  GetTicketMediaGridResponse,
  GetTicketMediaFilterOptionsResponse,
  GetTicketMediaFilterValuesRequest,
  GetTicketMediaFilterValuesResponse,
  MediaDownloadResponseDTO,
} from '@/types/tickets';

const BASE = '/api/v1/tickets';

class TicketsApi {
  // ── Grid & Filters ──────────────────────────────────────

  async getTicketsGrid(request: GetTicketsGridRequest = {}): Promise<GetTicketsGridResponse> {
    return handleApiCall<any>(() => apiClient.post(`${BASE}/grid`, request));
  }

  async getGridFilterOptions(): Promise<GetGridFilterOptionsResponse> {
    return handleApiCall<GetGridFilterOptionsResponse>(() =>
      apiClient.get(`${BASE}/grid/filter-options`)
    );
  }

  async searchFilterValues(field: string, search: string, limit: number = 50): Promise<FilterValuesResponse> {
    return handleApiCall<FilterValuesResponse>(() =>
      apiClient.get(`${BASE}/grid/filter-values/${field}`, {
        params: { search, limit },
      })
    );
  }

  // ── Ticket CRUD ─────────────────────────────────────────

  async bulkDeleteTickets(request: BulkDeleteTicketsRequest): Promise<BulkDeleteTicketsResponse> {
    return handleApiCall<BulkDeleteTicketsResponse>(() =>
      apiClient.post(`${BASE}/bulk-delete`, request)
    );
  }

  async deleteTicket(ticketId: string): Promise<any> {
    return handleApiCall<any>(() => apiClient.delete(`${BASE}/${ticketId}`));
  }

  async getTicketById(ticketId: string): Promise<TicketDetailsResponse> {
    return handleApiCall<TicketDetailsResponse>(() =>
      apiClient.get(`${BASE}/${ticketId}`)
    );
  }

  async getTicketSummary(ticketId: string): Promise<TicketSummaryResponse> {
    return handleApiCall<TicketSummaryResponse>(() =>
      apiClient.get(`${BASE}/${ticketId}/summary`)
    );
  }

  // ── Status & Timeline ──────────────────────────────────

  async changeTicketStatus(ticketId: string, request: ChangeTicketStatusRequest): Promise<ChangeTicketStatusResponse> {
    return handleApiCall<ChangeTicketStatusResponse>(() =>
      apiClient.put(`${BASE}/${ticketId}/status`, request)
    );
  }

  async getTicketTimeline(ticketId: string): Promise<TicketTimelineResponse> {
    return handleApiCall<TicketTimelineResponse>(() =>
      apiClient.get(`${BASE}/${ticketId}/timeline`)
    );
  }

  // ── Ticket Links ────────────────────────────────────────

  async getLinkedTickets(ticketId: string): Promise<LinkedTicketsResponse> {
    return handleApiCall<LinkedTicketsResponse>(() =>
      apiClient.get(`${BASE}/${ticketId}/links`)
    );
  }

  async createTicketLink(ticketId: string, request: CreateTicketLinkRequest): Promise<CreateTicketLinkResponse> {
    return handleApiCall<CreateTicketLinkResponse>(() =>
      apiClient.post(`${BASE}/${ticketId}/links`, request)
    );
  }

  async bulkCreateTicketLinks(ticketId: string, request: BulkCreateTicketLinksRequest): Promise<BulkCreateTicketLinksResponse> {
    return handleApiCall<BulkCreateTicketLinksResponse>(() =>
      apiClient.post(`${BASE}/${ticketId}/links`, request)
    );
  }

  async deleteTicketLink(ticketId: string, linkId: string): Promise<DeleteTicketLinkResponse> {
    return handleApiCall<DeleteTicketLinkResponse>(() =>
      apiClient.delete(`${BASE}/${ticketId}/links/${linkId}`)
    );
  }

  async bulkDeleteTicketLinks(ticketId: string, request: BulkDeleteTicketLinksRequest): Promise<BulkDeleteTicketLinksResponse> {
    return handleApiCall<BulkDeleteTicketLinksResponse>(() =>
      apiClient.delete(`${BASE}/${ticketId}/links`, { data: request })
    );
  }

  // ── Ticket Media ────────────────────────────────────────

  async getTicketMediaGrid(ticketId: string, request: GetTicketMediaGridRequest = {}): Promise<GetTicketMediaGridResponse> {
    return handleApiCall<GetTicketMediaGridResponse>(() =>
      apiClient.post(`${BASE}/${ticketId}/media/grid`, request)
    );
  }

  async getTicketMediaFilterOptions(ticketId: string): Promise<GetTicketMediaFilterOptionsResponse> {
    return handleApiCall<GetTicketMediaFilterOptionsResponse>(() =>
      apiClient.get(`${BASE}/${ticketId}/media/grid/filter-options`)
    );
  }

  async getTicketMediaFilterValues(
    ticketId: string,
    field: string,
    request: GetTicketMediaFilterValuesRequest = {}
  ): Promise<GetTicketMediaFilterValuesResponse> {
    const params: Record<string, string> = {};
    if (request.search) params.search = request.search;
    if (request.limit !== undefined) params.limit = request.limit.toString();

    return handleApiCall<GetTicketMediaFilterValuesResponse>(() =>
      apiClient.get(`${BASE}/${ticketId}/media/grid/filter-values/${field}`, { params })
    );
  }

  /** Returns a Blob — bypasses handleApiCall to preserve the binary response. */
  async TicketMediaDownload(
    incomingMediaIds?: string,
    incomingFolderIds?: string,
    incomingTicketId?: string
  ): Promise<MediaDownloadResponseDTO> {
    const response = await apiClient.post(
      `${BASE}/${incomingTicketId}/media/download-zip`,
      {
        fileIds: incomingMediaIds ? incomingMediaIds.split(',') : null,
        folderIds: incomingFolderIds ? incomingFolderIds.split(',') : null,
      },
      { responseType: 'blob' }
    );
    return response.data as MediaDownloadResponseDTO;
  }

  // ── Export ──────────────────────────────────────────────

  async exportTicketsGrid(request: {
    gridRequest: {
      filterModel?: any;
      sortModel?: any[];
      pageNumber?: number;
      pageSize?: number;
      globalSearch?: string;
    };
    options?: {
      selectedColumns?: string[];
      fileName?: string;
      includeFilterSummary?: boolean;
      timezoneOffsetMinutes?: number;
    };
  }): Promise<{
    mode: 'sync' | 'async';
    fileContents?: string;
    fileName?: string;
    contentType?: string;
    totalRecords?: number;
    jobId?: string;
    statusUrl?: string;
    estimatedSeconds?: number;
  }> {
    const exportRequest = { ...request };
    if (!exportRequest.options) exportRequest.options = {};
    if (exportRequest.options.timezoneOffsetMinutes === undefined || exportRequest.options.timezoneOffsetMinutes === null) {
      exportRequest.options.timezoneOffsetMinutes = new Date().getTimezoneOffset();
    }

    return handleApiCall<any>(() => apiClient.post(`${BASE}/export`, exportRequest));
  }

  async pollExportStatus(jobId: string): Promise<{
    status: 'queued' | 'processing' | 'completed' | 'failed' | 'expired';
    progress: number;
    message?: string;
    fileUrl?: string;
    errorMessage?: string;
  }> {
    return handleApiCall<any>(() => apiClient.get(`${BASE}/export/${jobId}/status`));
  }

  /** Returns a Blob — bypasses handleApiCall to preserve the binary response. */
  async downloadExportFile(jobId: string): Promise<Blob> {
    const response = await apiClient.get(`${BASE}/export/${jobId}/file`, {
      responseType: 'blob',
    });
    return response.data;
  }
}

export const ticketsApi = new TicketsApi();
