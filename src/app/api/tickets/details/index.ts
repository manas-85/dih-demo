import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import { GetFormRulesResponse, GetTicketFormDetailsResponse, UpdateTicketFormDataRequest, UpdateTicketFormDataResponse } from '@/types/ticket-details';

const BASE = '/api/v1/tickets';

class TicketDetailsApi {
  async getTicketFormDetails(ticketId: string): Promise<GetTicketFormDetailsResponse> {
    return handleApiCall<GetTicketFormDetailsResponse>(() =>
      apiClient.get(`${BASE}/${ticketId}/form-details`)
    );
  }

  async updateTicketFormData(ticketId: string, request: UpdateTicketFormDataRequest): Promise<UpdateTicketFormDataResponse> {
    return handleApiCall<UpdateTicketFormDataResponse>(() =>
      apiClient.put(`${BASE}/${ticketId}/form-data`, request)
    );
  }

  async getFormRules(
    typeId: string,
    formId: string,
    isActive: boolean = true,
    signal?: AbortSignal
  ): Promise<GetFormRulesResponse> {
    return handleApiCall<GetFormRulesResponse>(() =>
      apiClient.get(`${BASE}/types/${typeId}/rules/form-rules`, {
        params: { isActive, formId },
        signal,
      })
    );
  }
}

export const ticketDetailsApi = new TicketDetailsApi();
