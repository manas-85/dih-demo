import { createAPIString, createMultiOptionAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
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

/**
 * Tickets API Service
 */
class TicketsApi {
  /**
   * Fetches tickets grid data with optional sorting and filtering
   * @param {GetTicketsGridRequest} request - The request payload containing sort and filter models
   * @returns {Promise<GetTicketsGridResponse>}
   */
  async getTicketsGrid(request: GetTicketsGridRequest = {}): Promise<GetTicketsGridResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting tickets grid...', request.globalSearch ? `with search: "${request.globalSearch}"` : '');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets', 'grid', true, apiVersion);

        const data = await handleApiCall<any>(() =>
          axios.post(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Fetches grid filter options including column configurations, filter operators, and available filter values
   * @returns {Promise<GetGridFilterOptionsResponse>}
   */
  async getGridFilterOptions(): Promise<GetGridFilterOptionsResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting grid filter options...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets', 'grid/filter-options', false, apiVersion);

        const data = await handleApiCall<GetGridFilterOptionsResponse>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Search for filter values for a specific field
   * @param {string} field - The field name to search filter values for
   * @param {string} search - The search term
   * @param {number} limit - Maximum number of results to return (default: 50)
   * @returns {Promise<FilterValuesResponse>}
   */
  async searchFilterValues(field: string, search: string, limit: number = 50): Promise<FilterValuesResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'tickets', `grid/filter-values/${field}`, apiVersion);

        const data = await handleApiCall<FilterValuesResponse>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
            params: { search, limit },
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Bulk delete tickets by their IDs
   * @param {BulkDeleteTicketsRequest} request - The request payload containing ticket IDs to delete
   * @returns {Promise<BulkDeleteTicketsResponse>}
   */
  async bulkDeleteTickets(request: BulkDeleteTicketsRequest): Promise<BulkDeleteTicketsResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Bulk deleting tickets...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets', 'bulk-delete', true, apiVersion);

        const data = await handleApiCall<BulkDeleteTicketsResponse>(() =>
          axios.post(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Delete tickets by their ID
   * @returns {Promise<BulkDeleteTicketsResponse>}
   * @param ticketId
   */
  async deleteTicket(ticketId: string): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting ticket...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets', `${ticketId}`, false, apiVersion);

        const data = await handleApiCall<any>(() =>
          axios.delete(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Get ticket details by ticket ID
   * @param {string} ticketId - The ticket ID to fetch details for
   * @returns {Promise<TicketDetailsResponse>}
   */
  async getTicketById(ticketId: string): Promise<TicketDetailsResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting ticket details...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets', ticketId, false, apiVersion);

        const data = await handleApiCall<TicketDetailsResponse>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Get comprehensive ticket information for the Summary Tab display
   * @param {string} ticketId - Unique ticket identifier (Guid)
   * @returns {Promise<TicketSummaryResponse>}
   */
  async getTicketSummary(ticketId: string): Promise<TicketSummaryResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting ticket summary...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets', `${ticketId}/summary`, false, apiVersion);

        const data = await handleApiCall<TicketSummaryResponse>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Update ticket status with workflow validation and creates history record
   * @param {string} ticketId - Unique ticket identifier (Guid)
   * @param {Object} request - The request payload
   * @param {string} request.newStatusId - Target status identifier (Guid)
   * @param {string} [request.comment] - Optional comment for status change
   * @returns {Promise<{ ticketId: string; ticketDisplayId: string; previousStatusId: string; previousStatusName: string; newStatusId: string; newStatusName: string; changedAt: string; changedBy: string }>}
   */
  async changeTicketStatus(ticketId: string, request: ChangeTicketStatusRequest): Promise<ChangeTicketStatusResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Changing ticket status...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets', `${ticketId}/status`, false, apiVersion);

        const data = await handleApiCall<ChangeTicketStatusResponse>(() =>
          axios.put(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Get chronological history of ticket status changes
   * @param {string} ticketId - Unique ticket identifier (Guid)
   * @returns {Promise<{ ticketId: string; statusChanges: Array<{ id: string; fromStatusId: string | null; fromStatusName: string | null; toStatusId: string; toStatusName: string; transitionedAt: string; changedByUserId: string; changedByUserName: string; comments: string | null }> }>}
   */
  async getTicketTimeline(ticketId: string): Promise<TicketTimelineResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting ticket timeline...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets', `${ticketId}/timeline`, false, apiVersion);

        const data = await handleApiCall<TicketTimelineResponse>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Get all tickets linked to the current ticket
   * @param {string} ticketId - Unique ticket identifier (Guid)
   * @returns {Promise<{ ticketId: string; linkedTickets: Array<{ linkId: string; linkedTicketId: string; linkedTicketDisplayId: string; linkType: string; summary: string | null; ticketTypeId: string; ticketTypeName: string; formConfigurationId: string | null; formName: string | null; currentStatusId: string; currentStatusName: string; statusColor: string | null; createdAt: string }> }>}
   */
  async getLinkedTickets(ticketId: string): Promise<LinkedTicketsResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting linked tickets...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets', `${ticketId}/links`, false, apiVersion);

        const data = await handleApiCall<LinkedTicketsResponse>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Create a new link between two tickets
   * @param {string} ticketId - Parent ticket identifier (Guid)
   * @param {Object} request - The request payload
   * @param {string} request.linkedTicketId - Ticket to link (Guid)
   * @param {string} [request.linkType] - Type of relationship (default: "relates_to"). Valid values: "relates_to", "blocks", "blocked_by", "duplicates", "parent_child", "depends_on"
   * @returns {Promise<{ linkId: string; message: string }>}
   */
  async createTicketLink(ticketId: string, request: CreateTicketLinkRequest): Promise<CreateTicketLinkResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating ticket link...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets', `${ticketId}/links`, true, apiVersion);

        const data = await handleApiCall<CreateTicketLinkResponse>(() =>
          axios.post(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Create links between a parent ticket and multiple other tickets in a single request
   * Supports partial success where some links may be created successfully while others fail
   * @param {string} ticketId - Parent ticket identifier (Guid)
   * @param {Object} request - The request payload
   * @param {string[]} request.linkedTicketIds - List of ticket IDs to link (max 100, must be valid GUIDs, no duplicates, cannot link to itself)
   * @param {string} [request.linkType] - Type of relationship (default: "relates_to"). Valid values: "relates_to", "blocks", "blocked_by", "duplicates", "parent_child", "depends_on"
   * @returns {Promise<{ totalAttempted: number; successfulLinks: number; failedLinks: number; createdLinks: Array<{ linkId: string; linkedTicketId: string; linkedTicketDisplayId: string; linkType: string; createdAt: string }>; errors: Array<{ linkedTicketId: string; error: string }> }>}
   */
  async bulkCreateTicketLinks(ticketId: string, request: BulkCreateTicketLinksRequest): Promise<BulkCreateTicketLinksResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Bulk creating ticket links...', request.linkedTicketIds?.length ? `(${request.linkedTicketIds.length} tickets)` : '');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets', `${ticketId}/links`, true, apiVersion);

        const data = await handleApiCall<BulkCreateTicketLinksResponse>(() =>
          axios.post(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Remove a link between tickets (soft delete)
   * @param {string} ticketId - Parent ticket identifier (Guid)
   * @param {string} linkId - Link identifier to delete (Guid)
   * @returns {Promise<{ success: boolean }>}
   */
  async deleteTicketLink(ticketId: string, linkId: string): Promise<DeleteTicketLinkResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting ticket link...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets', `${ticketId}/links/${linkId}`, false, apiVersion);

        const data = await handleApiCall<DeleteTicketLinkResponse>(() =>
          axios.delete(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Delete multiple ticket links in a single request (soft delete)
   * Supports partial success where some links may be deleted successfully while others fail
   * @param {string} ticketId - Ticket unique identifier (Guid)
   * @param {Object} request - The request payload
   * @param {string[]} request.linkIds - List of link IDs to delete (max 100, must be valid GUIDs, no duplicates)
   * @returns {Promise<{ totalAttempted: number; successfulDeletions: number; failedDeletions: number; deletedLinks: Array<{ linkId: string; deletedAt: string }>; errors: Array<{ linkId: string; error: string }> }>}
   */
  async bulkDeleteTicketLinks(ticketId: string, request: BulkDeleteTicketLinksRequest): Promise<BulkDeleteTicketLinksResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Bulk deleting ticket links...', request.linkIds?.length ? `(${request.linkIds.length} links)` : '');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets', `${ticketId}/links`, false, apiVersion);

        const data = await handleApiCall<BulkDeleteTicketLinksResponse>(() =>
          axios.delete(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
            data: request,
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Retrieves ticket media files with advanced filtering, sorting, and pagination capabilities
   * @param {string} ticketId - Unique identifier of the ticket (Guid)
   * @param {GetTicketMediaGridRequest} request - The request payload containing filter model, sort model, page, and page size
   * @returns {Promise<GetTicketMediaGridResponse>}
   */
  async getTicketMediaGrid(ticketId: string, request: GetTicketMediaGridRequest = {}): Promise<GetTicketMediaGridResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting ticket media grid...', ticketId);

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets', `${ticketId}/media/grid`, true, apiVersion);

        const data = await handleApiCall<GetTicketMediaGridResponse>(() =>
          axios.post(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Returns available filter options for the ticket media grid, used to populate filter dropdowns in the UI
   * @param {string} ticketId - Unique identifier of the ticket (Guid)
   * @returns {Promise<GetTicketMediaFilterOptionsResponse>}
   */
  async getTicketMediaFilterOptions(ticketId: string): Promise<GetTicketMediaFilterOptionsResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting ticket media filter options...', ticketId);

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets', `${ticketId}/media/grid/filter-options`, false, apiVersion);

        const data = await handleApiCall<GetTicketMediaFilterOptionsResponse>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Returns distinct values for a searchable field, used for autocomplete/searchable dropdowns with large datasets
   * @param {string} ticketId - Unique identifier of the ticket (Guid)
   * @param {string} field - Field name to get values for (e.g., "FieldName", "UploadedByName")
   * @param {GetTicketMediaFilterValuesRequest} request - Optional request parameters containing search term and limit
   * @returns {Promise<GetTicketMediaFilterValuesResponse>}
   */
  async getTicketMediaFilterValues(
    ticketId: string,
    field: string,
    request: GetTicketMediaFilterValuesRequest = {}
  ): Promise<GetTicketMediaFilterValuesResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting ticket media filter values...', { ticketId, field, search: request.search });

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        // Build query parameters
        const queryParams = new URLSearchParams();
        if (request.search) queryParams.append('search', request.search);
        if (request.limit !== undefined) queryParams.append('limit', request.limit.toString());

        const queryString = queryParams.toString();
        const baseURL = createAPIString(environmentPassing, 'tickets', `${ticketId}/media/grid/filter-values/${field}`, false, apiVersion);
        const apiURL = queryString ? `${baseURL}?${queryString}` : baseURL;

        const data = await handleApiCall<GetTicketMediaFilterValuesResponse>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   *
   * @param incomingMediaIds
   * @param incomingFolderIds
   * @param incomingLocationId
   * @constructor
   */
  async TicketMediaDownload(incomingMediaIds?: string, incomingFolderIds?: string, incomingTicketId?: string): Promise<MediaDownloadResponseDTO> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Downloading location media...');
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        // Build request body based on parameter existence
        const request = {
          fileIds: incomingMediaIds ? incomingMediaIds.split(',') : null,
          folderIds: incomingFolderIds ? incomingFolderIds.split(',') : null,
        };

        const apiURL = createMultiOptionAPIString(environmentPassing, 'tickets', `${incomingTicketId}/media/download-zip`, apiVersion);

        const data = await handleApiCall<MediaDownloadResponseDTO>(() =>
          axios.post(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
            responseType: 'blob', // Important for binary file download
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Export tickets grid to Excel (Bulk Export)
   * POST /api/v1/tickets/export
   * Supports both sync (< 10K records) and async (≥ 10K records) modes
   * @param {Object} request - Export request
   * @param {Object} request.gridRequest - Grid filters and sorting
   * @param {Object} [request.gridRequest.filterModel] - Filter conditions
   * @param {Array} [request.gridRequest.sortModel] - Sort configuration
   * @param {Object} [request.options] - Optional export configuration
   * @param {string[]} [request.options.selectedColumns] - Specific columns to export in display order (null = all)
   * @param {string[]} [request.options.selectedRowIds] - Selected row IDs to filter export
   * @param {string} [request.options.fileName] - Custom filename (without extension)
   * @param {boolean} [request.options.includeFilterSummary] - Include filter summary sheet (default: true)
   * @param {number} [request.options.timezoneOffsetMinutes] - Timezone offset for date formatting (defaults to browser timezone)
   * @returns {Promise<Object>} Response with mode ('sync' or 'async'), fileContents (sync) or jobId (async)
   */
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
    fileContents?: string; // Base64-encoded (sync mode only)
    fileName?: string; // Sync mode only
    contentType?: string; // Sync mode only
    totalRecords?: number; // Sync mode only
    jobId?: string; // Async mode only
    statusUrl?: string; // Async mode only
    estimatedSeconds?: number; // Async mode only
  }> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Exporting tickets grid...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        if (!environmentPassing) {
          reject(new Error('API base URL is not configured'));
          return;
        }

        // Prepare the export request with timezone
        const exportRequest = { ...request };

        // Ensure timezoneOffsetMinutes is always sent (default to browser timezone if not provided)
        if (!exportRequest.options) {
          exportRequest.options = {};
        }
        if (exportRequest.options.timezoneOffsetMinutes === undefined || exportRequest.options.timezoneOffsetMinutes === null) {
          exportRequest.options.timezoneOffsetMinutes = new Date().getTimezoneOffset();
        }

        const apiURL = createAPIString(environmentPassing, 'tickets', 'export', true, apiVersion);

        const response = await handleApiCall<any>(() =>
          axios.post(apiURL, exportRequest, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        // Validate response
        if (!response) {
          reject(new Error('Empty response received from server'));
          return;
        }

        if (!response.mode || !['sync', 'async'].includes(response.mode)) {
          reject(new Error('Invalid response format: mode must be "sync" or "async"'));
          return;
        }

        console.log(`✅ Successfully initiated export (mode: ${response.mode})`);

        resolve(response);
      } catch (error) {
        console.error('❌ Error exporting tickets grid:', error);
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Poll export job status (Async exports only)
   * GET /api/v1/tickets/export/{jobId}/status
   * @param {string} jobId - The export job ID
   * @returns {Promise<Object>} Status response with progress and file URL when completed
   */
  async pollExportStatus(jobId: string): Promise<{
    status: 'queued' | 'processing' | 'completed' | 'failed' | 'expired';
    progress: number; // 0-100
    message?: string;
    fileUrl?: string; // Download URL (only when completed)
    errorMessage?: string; // Error details (only when failed)
  }> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!jobId) {
          reject(new Error('Job ID is required'));
          return;
        }

        console.log(`🔄 Polling export status for job: ${jobId}`);

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        if (!environmentPassing) {
          reject(new Error('API base URL is not configured'));
          return;
        }

        const apiURL = createAPIString(
          environmentPassing,
          'tickets',
          `export/${jobId}/status`,
          false,
          apiVersion
        );

        const response = await handleApiCall<any>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        // Validate response
        if (!response) {
          reject(new Error('Empty response received from server'));
          return;
        }

        if (!response.status) {
          reject(new Error('Invalid response format: status is required'));
          return;
        }

        resolve(response);
      } catch (error) {
        console.error(`❌ Error polling export status for job ${jobId}:`, error);
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Download export file (Async exports only)
   * GET /api/v1/tickets/export/{jobId}/file
   * @param {string} jobId - The export job ID
   * @returns {Promise<Blob>} Excel file blob
   */
  async downloadExportFile(jobId: string): Promise<Blob> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!jobId) {
          reject(new Error('Job ID is required'));
          return;
        }

        console.log(`🔄 Downloading export file for job: ${jobId}`);

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        if (!environmentPassing) {
          reject(new Error('API base URL is not configured'));
          return;
        }

        const apiURL = createAPIString(
          environmentPassing,
          'tickets',
          `export/${jobId}/file`,
          false,
          apiVersion
        );

        const response = await axios.get(apiURL, {
          
          headers: getHeaders(),
          responseType: 'blob',
        });

        // Validate response
        if (!response.data) {
          reject(new Error('Empty response received from server'));
          return;
        }

        console.log(`✅ Successfully downloaded export file`);

        resolve(response.data as Blob);
      } catch (error) {
        console.error(`❌ Error downloading export file for job ${jobId}:`, error);
        reject(handleApiError(error));
      }
    });
  }
}

export const ticketsApi = new TicketsApi();
