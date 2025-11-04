import { createAPIString, createMultiOptionAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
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
  DeleteMediaFilesResponse,
} from '@/types/tickets';
import {
  LocationMediaListDTO,
  PathHierarchyDTO,
  Folder,
  LocationDeleteDirectoryResponseDTO,
  LocationUploadMediaRequestDTO,
  LocationUploadMediaResponseDTO,
  LocationDeleteMediaRequestDTO,
  DownloadMediaFilesRequest,
} from '@/types/location-types';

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
   * List all media folders for a location with file counts and statistics
   * @param {string} locationId - The unique identifier of the location (ULID)
   * @returns {Promise<LocationMediaListDTO>}
   */
  async listFolders(locationId: string): Promise<LocationMediaListDTO> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting media folders...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${locationId}/media/folders`, apiVersion);

        const data = await handleApiCall<LocationMediaListDTO>(() =>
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
}

export const ticketsApi = new TicketsApi();
