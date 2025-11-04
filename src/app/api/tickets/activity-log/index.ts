import { createAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import {
  GetTicketHistoryRequest,
  GetTicketHistoryResponse,
  ExportTicketHistoryRequest,
} from '@/types/tickets';

/**
 * Ticket Activity History API Service
 */
class TicketActivityLogApi {
  /**
   * Get ticket history/activity log
   * GET /api/v1/tickets/{ticketId}/history
   * @param {GetTicketHistoryRequest} request - The request parameters
   * @returns {Promise<GetTicketHistoryResponse>}
   */
  async getTicketHistory(request: GetTicketHistoryRequest): Promise<GetTicketHistoryResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting ticket history...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        // Build query parameters
        const queryParams = new URLSearchParams();
        if (request.page !== undefined) queryParams.append('page', request.page.toString());
        if (request.pageSize !== undefined) queryParams.append('pageSize', request.pageSize.toString());
        if (request.timezoneOffsetMinutes !== undefined)
          queryParams.append('timezoneOffsetMinutes', request.timezoneOffsetMinutes.toString());
        if (request.sortDescending !== undefined)
          queryParams.append('sortDescending', request.sortDescending.toString());
        if (request.searchTerm) queryParams.append('searchTerm', request.searchTerm);
        if (request.categoryFilter) queryParams.append('categoryFilter', request.categoryFilter);
        if (request.sortBy) queryParams.append('sortBy', request.sortBy);

        const queryString = queryParams.toString();
        const apiURL =
          createAPIString(environmentPassing, 'tickets', `${request.ticketId}/history`, false, apiVersion) +
          (queryString ? `?${queryString}` : '');

        const data = await handleApiCall<GetTicketHistoryResponse>(() =>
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
   * Export ticket history as Excel file
   * GET /api/v1/tickets/{ticketId}/history/export
   * @param {ExportTicketHistoryRequest} request - The request parameters
   * @returns {Promise<Blob>} - Binary Excel file data
   */
  async exportTicketHistory(request: ExportTicketHistoryRequest): Promise<Blob> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Exporting ticket history...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        // Build query parameters
        const queryParams = new URLSearchParams();
        if (request.searchTerm) queryParams.append('searchTerm', request.searchTerm);
        if (request.categoryFilter) queryParams.append('categoryFilter', request.categoryFilter);
        if (request.timezoneOffsetMinutes !== undefined)
          queryParams.append('timezoneOffsetMinutes', request.timezoneOffsetMinutes.toString());

        const queryString = queryParams.toString();
        const apiURL =
          createAPIString(environmentPassing, 'tickets', `${request.ticketId}/history/export`, false, apiVersion) +
          (queryString ? `?${queryString}` : '');

        const response = await axios.get(apiURL, {
          timeout: parseInt(environmentTimeout),
          headers: getHeaders(),
          responseType: 'blob', // Important for Excel file download
        });

        resolve(response.data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }
}

export const ticketActivityLogApi = new TicketActivityLogApi();
