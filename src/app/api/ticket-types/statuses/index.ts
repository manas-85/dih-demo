import { createAPIString, createMultiOptionAPIStringNoMethodName, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import { 
  StatusCategory, 
  TicketStatusesByTypeResponse, 
  CreateTicketStatusRequest, 
  CreateTicketStatusResponse, 
  UpdateTicketStatusRequest, 
  BulkUpdateStatusesRequest, 
  BulkUpdateStatusesResponse,
  ReorderTicketStatusesRequest
} from '@/types/ticket-types';

class TicketStatusesApi {
  /**
   * Get all status categories
   * @returns {Promise<StatusCategory[]>}
   */
  async getAllStatusCategories(): Promise<StatusCategory[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting all status categories...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'tickets/status-categories', apiVersion, 'GET');

        const data = await handleApiCall<StatusCategory[]>(() =>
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
   * Get ticket statuses by type
   * @param {string} ticketTypeId
   * @returns {Promise<TicketStatusesByTypeResponse>}
   */
  async getTicketStatusesByType(ticketTypeId: string, signal?: AbortSignal): Promise<TicketStatusesByTypeResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting ticket statuses by type...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/statuses`, false, apiVersion);

        const data = await handleApiCall<TicketStatusesByTypeResponse>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
            signal,
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Create ticket status
   * @param {string} ticketTypeId
   * @param {CreateTicketStatusRequest} request
   * @returns {Promise<CreateTicketStatusResponse>}
   */
  async createTicketStatus(ticketTypeId: string, request: CreateTicketStatusRequest): Promise<CreateTicketStatusResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating ticket status...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/statuses`, false, apiVersion);

        const data = await handleApiCall<CreateTicketStatusResponse>(() =>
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
   * Update ticket status
   * @param {string} ticketTypeId
   * @param {string} statusId
   * @param {UpdateTicketStatusRequest} request
   * @returns {Promise<void>}
   */
  async updateTicketStatus(ticketTypeId: string, statusId: string, request: UpdateTicketStatusRequest): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating ticket status...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/statuses/${statusId}`, false, apiVersion);

        await handleApiCall<void>(() =>
          axios.put(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve();
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Delete ticket status
   * @param {string} ticketTypeId
   * @param {string} statusId
   * @returns {Promise<void>}
   */
  async deleteTicketStatus(ticketTypeId: string, statusId: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting ticket status...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/statuses/${statusId}`, false, apiVersion);

        await handleApiCall<void>(() =>
          axios.delete(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve();
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Bulk update ticket statuses
   * @param {string} ticketTypeId
   * @param {BulkUpdateStatusesRequest} request
   * @returns {Promise<BulkUpdateStatusesResponse>}
   */
  async bulkUpdateTicketStatuses(ticketTypeId: string, request: BulkUpdateStatusesRequest): Promise<BulkUpdateStatusesResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Bulk updating ticket statuses...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/statuses/bulk`, false, apiVersion);

        const data = await handleApiCall<BulkUpdateStatusesResponse>(() =>
          axios.patch(apiURL, request, {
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
   * Reorder ticket statuses
   * @param {string} ticketTypeId
   * @param {ReorderTicketStatusesRequest} request
   * @returns {Promise<void>}
   */
  async reorderTicketStatuses(ticketTypeId: string, request: ReorderTicketStatusesRequest): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Reordering ticket statuses...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/statuses/reorder`, false, apiVersion);

        await handleApiCall<void>(() =>
          axios.put(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve();
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }
}

export const ticketStatusesApi = new TicketStatusesApi();
