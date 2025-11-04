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
   * Get the complete folder hierarchy from root to the specified folder (breadcrumb)
   * @param {string} locationId - The unique identifier of the location (ULID)
   * @param {string} folderId - The folder ID to get the path for (ULID)
   * @returns {Promise<PathHierarchyDTO>}
   */
  async getFolderPath(locationId: string, folderId: string): Promise<PathHierarchyDTO> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting folder path...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${locationId}/media/folders/${folderId}/path`, apiVersion);

        const data = await handleApiCall<PathHierarchyDTO>(() =>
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
   * Create a new custom media folder for a location
   * @param {string} locationId - The unique identifier of the location (ULID)
   * @param {Object} request - The request payload
   * @param {string} request.displayName - The display name for the folder (max 100 chars)
   * @param {string} [request.parentFolderId] - Parent folder ID for nested folders. Omit for root-level folder
   * @returns {Promise<Folder>}
   */
  async createFolder(locationId: string, request: { displayName: string; parentFolderId?: string }): Promise<Folder> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating folder...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${locationId}/media/folders`, apiVersion);

        const data = await handleApiCall<Folder>(() =>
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
   * Delete one or more custom media folders and all their contents (soft delete)
   * Supports batch deletion and recursive deletion of nested subfolders
   * @param {string} locationId - The unique identifier of the location (ULID)
   * @param {Object} request - The request payload
   * @param {string[]} request.folderIds - Array of folder IDs to delete (max 50 folders)
   * @returns {Promise<LocationDeleteDirectoryResponseDTO>}
   */
  async deleteFolders(locationId: string, request: { folderIds: string[] }): Promise<LocationDeleteDirectoryResponseDTO> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting folders...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${locationId}/media/folders`, apiVersion);

        const data = await handleApiCall<LocationDeleteDirectoryResponseDTO>(() =>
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
   * Save multiple media file records after batch upload to object storage
   * Supports up to 100 files per request and partial success (207 Multi-Status)
   * @param {string} locationId - The unique identifier of the location (ULID)
   * @param {LocationUploadMediaRequestDTO} request - The request payload containing array of files
   * @returns {Promise<LocationUploadMediaResponseDTO>}
   */
  async batchSaveMediaFiles(locationId: string, request: LocationUploadMediaRequestDTO): Promise<LocationUploadMediaResponseDTO> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Saving batch media files...', request.files?.length ? `(${request.files.length} files)` : '');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${locationId}/media/files/batch`, apiVersion);

        const data = await handleApiCall<LocationUploadMediaResponseDTO>(() =>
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
   * Delete media file metadata after files have been deleted from object storage
   * Supports batch deletion of up to 100 files per request with partial success
   * @param {string} locationId - The unique identifier of the location (ULID)
   * @param {LocationDeleteMediaRequestDTO} request - The request payload containing array of media file IDs
   * @returns {Promise<{ deletedCount: number; deletedFileIds: string[]; errors: string[] }>}
   */
  async deleteMediaFiles(locationId: string, request: LocationDeleteMediaRequestDTO): Promise<DeleteMediaFilesResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting media files...', request.mediaFileIds?.length ? `(${request.mediaFileIds.length} files)` : '');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${locationId}/media/files`, apiVersion);

        const data = await handleApiCall<DeleteMediaFilesResponse>(() =>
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
   * Download multiple files and/or folders as a ZIP archive with preserved folder structure
   * @param {string} locationId - The unique identifier of the location (ULID)
   * @param {DownloadMediaFilesRequest} request - The request payload containing fileIds and/or folderIds
   * @returns {Promise<Blob>} - Binary ZIP file data
   */
  async downloadMediaFilesAsZip(locationId: string, request: DownloadMediaFilesRequest): Promise<Blob> {
    return new Promise(async (resolve, reject) => {
      try {
        const fileCount = (request.fileIds?.length || 0) + (request.folderIds?.length || 0);
        console.log('🔄 Downloading media files as ZIP...', `(${fileCount} items)`);

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${locationId}/media/download`, apiVersion);

        const response = await axios.post(apiURL, request, {
          timeout: parseInt(environmentTimeout),
          headers: getHeaders(),
          responseType: 'blob', // Important for binary ZIP file download
        });

        resolve(response.data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }
}

export const ticketsApi = new TicketsApi();
