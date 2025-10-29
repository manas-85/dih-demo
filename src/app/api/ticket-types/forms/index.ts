import { createAPIString, createMultiOptionAPIStringNoMethodName, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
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

class FormConfigurationsApi {
  /**
   * Get all form configurations for a specific ticket type
   * @param {string} ticketTypeId
   * @returns {Promise<FormConfiguration[]>}
   */
  async getFormConfigurations(ticketTypeId: string): Promise<FormConfiguration[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting form configurations...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/forms`, false, apiVersion);

        const data = await handleApiCall<FormConfiguration[]>(() =>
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
   * Get complete form configuration with sections, fields, input configs, and available option groups
   * If user has a draft, it merges draft changes with published configuration
   * @param {string} formId
   * @returns {Promise<FormConfiguration>}
   */
  async getFormConfiguration(formId: string): Promise<FormConfiguration> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting form configuration...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types/forms', formId, false, apiVersion);

        const data = await handleApiCall<FormConfiguration>(() =>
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
   * Create a new form configuration shell for a ticket type
   * Initially unpublished with no sections or fields
   * @param {string} ticketTypeId
   * @param {CreateFormConfigurationRequest} request
   * @returns {Promise<CreateFormConfigurationResponse>}
   */
  async createFormConfiguration(ticketTypeId: string, request: CreateFormConfigurationRequest): Promise<CreateFormConfigurationResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating form configuration...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/forms`, false, apiVersion);

        const data = await handleApiCall<CreateFormConfigurationResponse>(() =>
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
   * Update the metadata (name, description) of an existing form configuration
   * @param {string} formId
   * @param {UpdateFormConfigurationRequest} request
   * @returns {Promise<void>}
   */
  async updateFormConfiguration(formId: string, request: UpdateFormConfigurationRequest): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating form configuration...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types/forms', formId, false, apiVersion);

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
   * Soft-delete a form configuration
   * Cannot delete if form is in use by tickets
   * @param {string} formId
   * @returns {Promise<void>}
   */
  async deleteFormConfiguration(formId: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting form configuration...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types/forms', formId, false, apiVersion);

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
   * Create a draft for a form configuration with complete structure
   * Frontend generates all UUIDv7 GUIDs that will be preserved when published
   * @param {string} formId
   * @param {CreateFormConfigurationDraftRequest} request
   * @returns {Promise<CreateFormConfigurationDraftResponse>}
   */
  async createFormConfigurationDraft(formId: string, request: CreateFormConfigurationDraftRequest): Promise<CreateFormConfigurationDraftResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating form configuration draft...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types/forms', `${formId}/drafts`, false, apiVersion);

        const data = await handleApiCall<CreateFormConfigurationDraftResponse>(() =>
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
   * Update an existing draft
   * Supports partial updates with intelligent merging
   * @param {string} draftId
   * @param {UpdateFormConfigurationDraftRequest} request
   * @returns {Promise<UpdateFormConfigurationDraftResponse>}
   */
  async updateFormConfigurationDraft(draftId: string, request: UpdateFormConfigurationDraftRequest): Promise<UpdateFormConfigurationDraftResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating form configuration draft...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types/drafts', draftId, false, apiVersion);

        const data = await handleApiCall<UpdateFormConfigurationDraftResponse>(() =>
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
   * Publish a draft, creating or updating database records with frontend-generated GUIDs
   * Uses upsert pattern to preserve existing data
   * @param {string} draftId
   * @returns {Promise<PublishFormConfigurationDraftResponse>}
   */
  async publishFormConfigurationDraft(draftId: string): Promise<PublishFormConfigurationDraftResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Publishing form configuration draft...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types/drafts', `${draftId}/publish`, false, apiVersion);

        const data = await handleApiCall<PublishFormConfigurationDraftResponse>(() =>
          axios.post(apiURL, {}, {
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
   * Delete a draft (soft-delete)
   * Does not affect published configuration
   * @param {string} draftId
   * @returns {Promise<void>}
   */
  async deleteFormConfigurationDraft(draftId: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting form configuration draft...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types/drafts', draftId, false, apiVersion);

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
}

export const formConfigurationsApi = new FormConfigurationsApi();