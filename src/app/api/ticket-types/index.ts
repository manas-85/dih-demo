import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import {
  CreateTicketTypeRequest,
  CreateTicketTypeResponse,
  TicketTypeDto,
  UpdateTicketTypeRequest,
  TicketTypeFieldBankResponse,
  UpdateTicketTypeFieldBankRequest,
  UpdateTicketTypeFieldBankResponse,
  TicketTypeRulesClientPayloadResponse,
  FieldDependenciesResponse,
  FieldDependency,
  CreateFieldDependencyRequest,
  UpdateFieldDependencyRequest,
  PublishedFormFieldsResponse,
} from '@/types/ticket-types';

const BASE = '/api/v1/tickets';

class TicketTypesApi {
  async getAllTicketTypes(): Promise<TicketTypeDto[]> {
    return handleApiCall<TicketTypeDto[]>(() => apiClient.get(`${BASE}/types`));
  }

  async createTicketType(request: CreateTicketTypeRequest): Promise<CreateTicketTypeResponse> {
    const data = await handleApiCall<any>(() => apiClient.post(`${BASE}/types`, request));
    return {
      ticketTypeId: data?.ticketTypeId,
      typeName: data?.typeName,
      description: data?.description,
      ticketIdPrefix: data?.ticketIdPrefix,
      coreFieldsCopied: data?.coreFieldsCopied,
      nonCoreFieldsCopied: data?.nonCoreFieldsCopied,
    };
  }

  async updateTicketType(id: string, request: UpdateTicketTypeRequest): Promise<void> {
    await handleApiCall<void>(() => apiClient.put(`${BASE}/types/${id}`, request));
  }

  async deleteTicketType(id: string): Promise<void> {
    await handleApiCall<void>(() => apiClient.delete(`${BASE}/types/${id}`));
  }

  async getTicketTypeFieldBank(id: string, signal?: AbortSignal): Promise<TicketTypeFieldBankResponse> {
    return handleApiCall<TicketTypeFieldBankResponse>(() =>
      apiClient.get(`${BASE}/types/${id}/field-bank`, { signal })
    );
  }

  async updateTicketTypeFieldBank(id: string, request: UpdateTicketTypeFieldBankRequest): Promise<UpdateTicketTypeFieldBankResponse> {
    return handleApiCall<UpdateTicketTypeFieldBankResponse>(() =>
      apiClient.put(`${BASE}/types/${id}/field-bank`, request)
    );
  }

  async getTicketTypeRulesClientPayload(
    ticketTypeId: string,
    statusId: string,
    signal?: AbortSignal
  ): Promise<TicketTypeRulesClientPayloadResponse> {
    return handleApiCall<TicketTypeRulesClientPayloadResponse>(() =>
      apiClient.get(`${BASE}/types/${ticketTypeId}/rules/client-payload`, {
        params: { statusId },
        signal,
      })
    );
  }

  // ── Field Dependencies ──────────────────────────────────

  async getFieldDependencies(ticketTypeId: string, formId: string, signal?: AbortSignal): Promise<FieldDependenciesResponse> {
    return handleApiCall<FieldDependenciesResponse>(() =>
      apiClient.get(`${BASE}/types/${ticketTypeId}/field-dependencies`, {
        params: { formId },
        signal,
      })
    );
  }

  async createFieldDependency(ticketTypeId: string, request: CreateFieldDependencyRequest): Promise<FieldDependency> {
    return handleApiCall<FieldDependency>(() =>
      apiClient.post(`${BASE}/types/${ticketTypeId}/field-dependencies`, request)
    );
  }

  async updateFieldDependency(
    ticketTypeId: string,
    dependencyId: string,
    request: UpdateFieldDependencyRequest
  ): Promise<FieldDependency> {
    return handleApiCall<FieldDependency>(() =>
      apiClient.put(`${BASE}/types/${ticketTypeId}/field-dependencies/${dependencyId}`, request)
    );
  }

  async deleteFieldDependency(ticketTypeId: string, dependencyId: string): Promise<void> {
    await handleApiCall<void>(() =>
      apiClient.delete(`${BASE}/types/${ticketTypeId}/field-dependencies/${dependencyId}`)
    );
  }

  async getPublishedFormFields(
    ticketTypeId: string,
    formId: string,
    signal?: AbortSignal
  ): Promise<PublishedFormFieldsResponse> {
    return handleApiCall<PublishedFormFieldsResponse>(() =>
      apiClient.get(`${BASE}/types/${ticketTypeId}/forms/published/fields`, {
        params: { formId },
        signal,
      })
    );
  }
}

export const ticketTypesApi = new TicketTypesApi();
