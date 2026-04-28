import { createAPIString, createMultiOptionAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import { GetFormRulesResponse, GetTicketFormDetailsResponse, UpdateTicketFormDataRequest, UpdateTicketFormDataResponse } from '@/types/ticket-details';

/**
 * Module: TicketDetailsApi
 * API service for ticket form operations — fetching form structure/responses,
 * updating field data, and retrieving form rules (formulas, conditions, validations).
 */
class TicketDetailsApi {
  // ── Form Details ──────────────────────────────────────────

  /**
   * Fetches the full form structure and field responses for a ticket.
   * GET /tickets/{ticketId}/form-details
   *
   * @param ticketId - The ticket to fetch form details for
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

  // ── Form Data Updates ────────────────────────────────────

  /**
   * Persists field-level changes to a ticket's form data (values, dropdowns, media, tags).
   * PUT /tickets/{ticketId}/form-data
   *
   * @param ticketId - The ticket to update
   * @param request - Section instances with updated field data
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

  // ── Form Rules ───────────────────────────────────────────

  /**
   * Fetches form rules (formulas, conditions, validations) for a ticket type's form.
   * GET /tickets/types/{typeId}/rules/form-rules?isActive={isActive}&formId={formId}
   *
   * @param typeId - The ticket type whose rules to fetch
   * @param formId - The specific form configuration to filter rules by
   * @param isActive - Filter by active status (defaults to true)
   * @param signal - Optional AbortSignal to cancel in-flight requests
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
