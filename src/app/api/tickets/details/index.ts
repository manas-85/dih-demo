import { createAPIString, createMultiOptionAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import { GetFormRulesResponse, GetTicketFormDetailsResponse, UpdateTicketFormDataRequest, UpdateTicketFormDataResponse } from '@/types/ticket-details';

/**
 * Ticket Details API Service
 */
class TicketDetailsApi {
  /**
   * Get ticket form details by ticket ID
   * @param {string} ticketId - The ticket ID to fetch form details for
   * @returns {Promise<GetTicketFormDetailsResponse>}
   */
  async getTicketFormDetails(ticketId: string): Promise<GetTicketFormDetailsResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting ticket form details...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets', `${ticketId}/form-details`, false, apiVersion);

        const data = await handleApiCall<GetTicketFormDetailsResponse>(() =>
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
   * Update ticket form data
   * @param {string} ticketId - The ticket ID to update form data for
   * @param {UpdateTicketFormDataRequest} request - The form data update request
   * @returns {Promise<UpdateTicketFormDataResponse>}
   */
  async updateTicketFormData(ticketId: string, request: UpdateTicketFormDataRequest): Promise<UpdateTicketFormDataResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating ticket form data...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets', `${ticketId}/form-data`, false, apiVersion);

        const data = await handleApiCall<UpdateTicketFormDataResponse>(() =>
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
   * Get form rules by type ID and form ID
   * @param typeId
   * @param formId
   * @param isActive
   * @returns
   */
  async getFormRules(typeId: string, formId: string, isActive: boolean = true, signal?: AbortSignal): Promise<GetFormRulesResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'tickets', `types/${typeId}/rules/form-rules`, apiVersion, 'GET', [
          { Key: 'isActive', Value: isActive },
          { Key: 'formId', Value: formId },
        ]);

        const data = await handleApiCall<GetFormRulesResponse>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
            signal,
          })
        );

        resolve(data);
      } catch (error) {
        reject(
          handleApiError(error, {
            401: 'Invalid or missing JWT token',
            429: 'Too many requests. Please try again later.',
          })
        );
      }
    });
  }
}

export const ticketDetailsApi = new TicketDetailsApi();
