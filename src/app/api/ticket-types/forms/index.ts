import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import {
  FormConfiguration,
  CreateFormConfigurationRequest,
  CreateFormConfigurationResponse,
  UpdateFormConfigurationRequest,
  CreateFormConfigurationDraftRequest,
  CreateFormConfigurationDraftResponse,
  UpdateFormConfigurationDraftRequest,
  UpdateFormConfigurationDraftResponse,
  PublishFormConfigurationDraftResponse,
} from '@/types/ticket-type-form-configurations';

const BASE = '/api/v1/tickets';

class FormConfigurationsApi {
  // ── Form Configurations ─────────────────────────────────

  async getFormConfigurations(ticketTypeId: string): Promise<FormConfiguration[]> {
    return handleApiCall<FormConfiguration[]>(() =>
      apiClient.get(`${BASE}/types/${ticketTypeId}/forms`)
    );
  }

  async getFormConfiguration(formId: string): Promise<FormConfiguration> {
    return handleApiCall<FormConfiguration>(() =>
      apiClient.get(`${BASE}/types/forms/${formId}`)
    );
  }

  async createFormConfiguration(ticketTypeId: string, request: CreateFormConfigurationRequest): Promise<CreateFormConfigurationResponse> {
    return handleApiCall<CreateFormConfigurationResponse>(() =>
      apiClient.post(`${BASE}/types/${ticketTypeId}/forms`, request)
    );
  }

  async updateFormConfiguration(formId: string, request: UpdateFormConfigurationRequest): Promise<void> {
    await handleApiCall<void>(() =>
      apiClient.put(`${BASE}/types/forms/${formId}`, request)
    );
  }

  async deleteFormConfiguration(formId: string): Promise<void> {
    await handleApiCall<void>(() => apiClient.delete(`${BASE}/types/forms/${formId}`));
  }

  // ── Form Configuration Drafts ───────────────────────────

  async createFormConfigurationDraft(formId: string, request: CreateFormConfigurationDraftRequest): Promise<CreateFormConfigurationDraftResponse> {
    return handleApiCall<CreateFormConfigurationDraftResponse>(() =>
      apiClient.post(`${BASE}/types/forms/${formId}/drafts`, request)
    );
  }

  async updateFormConfigurationDraft(draftId: string, request: UpdateFormConfigurationDraftRequest): Promise<UpdateFormConfigurationDraftResponse> {
    return handleApiCall<UpdateFormConfigurationDraftResponse>(() =>
      apiClient.patch(`${BASE}/types/drafts/${draftId}`, request)
    );
  }

  async publishFormConfigurationDraft(draftId: string): Promise<PublishFormConfigurationDraftResponse> {
    return handleApiCall<PublishFormConfigurationDraftResponse>(() =>
      apiClient.post(`${BASE}/types/drafts/${draftId}/publish`, {})
    );
  }

  async deleteFormConfigurationDraft(draftId: string): Promise<void> {
    await handleApiCall<void>(() => apiClient.delete(`${BASE}/types/drafts/${draftId}`));
  }
}

export const formConfigurationsApi = new FormConfigurationsApi();
