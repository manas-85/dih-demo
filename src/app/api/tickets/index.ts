import { createAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import { GetTicketsGridRequest, GetTicketsGridResponse, GetGridFilterOptionsResponse, BulkDeleteTicketsRequest, BulkDeleteTicketsResponse, TicketDetailsResponse } from '@/types/tickets';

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
        console.log('🔄 Getting tickets grid...');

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
}

export const ticketsApi = new TicketsApi();
