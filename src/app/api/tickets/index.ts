import { createAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import { GetTicketsGridRequest, GetTicketsGridResponse } from '@/types/tickets';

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
}

export const ticketsApi = new TicketsApi();
