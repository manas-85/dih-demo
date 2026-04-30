import { createAPIString, createMultiOptionAPIString, createMultiOptionAPIStringNoMethodName, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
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

class TicketTypesApi {
  /**
   * Get all ticket types
   * @returns {Promise<TicketTypeDto[]>}
   */
  async getAllTicketTypes(): Promise<TicketTypeDto[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting all ticket types...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'tickets/types', apiVersion, 'GET');

        const data = await handleApiCall<TicketTypeDto[]>(() =>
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
   * Create ticket type
   * @param {CreateTicketTypeRequest} request
   * @returns {Promise<CreateTicketTypeResponse>}
   */
  async createTicketType(request: CreateTicketTypeRequest): Promise<CreateTicketTypeResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating ticket type...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'tickets/types', apiVersion, 'POST');

        const data = await handleApiCall<any>(() =>
          axios.post(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve({
          ticketTypeId: data?.ticketTypeId,
          typeName: data?.typeName,
          description: data?.description,
          ticketIdPrefix: data?.ticketIdPrefix,
          coreFieldsCopied: data?.coreFieldsCopied,
          nonCoreFieldsCopied: data?.nonCoreFieldsCopied,
        });
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Update ticket type
   * @param {string} id
   * @param {UpdateTicketTypeRequest} request
   * @returns {Promise<void>}
   */
  async updateTicketType(id: string, request: UpdateTicketTypeRequest): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating ticket type...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', id, true, apiVersion);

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
   * Delete ticket type
   * @param {string} id
   * @returns {Promise<void>}
   */
  async deleteTicketType(id: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting ticket type...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', id, false, apiVersion);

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
   * Get ticket type field bank configuration
   * @param {string} id
   * @returns {Promise<TicketTypeFieldBankResponse>}
   */
  async getTicketTypeFieldBank(id: string, signal?: AbortSignal): Promise<TicketTypeFieldBankResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting ticket type field bank...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${id}/field-bank`, false, apiVersion);

        const data = await handleApiCall<TicketTypeFieldBankResponse>(() =>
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
   * Update ticket type field bank configuration
   * @param {string} id
   * @param {UpdateTicketTypeFieldBankRequest} request
   * @returns {Promise<UpdateTicketTypeFieldBankResponse>}
   */
  async updateTicketTypeFieldBank(id: string, request: UpdateTicketTypeFieldBankRequest): Promise<UpdateTicketTypeFieldBankResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating ticket type field bank...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${id}/field-bank`, true, apiVersion);

        const data = await handleApiCall<UpdateTicketTypeFieldBankResponse>(() =>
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
   * Get ticket type rules client payload for a status
   * @param {string} ticketTypeId
   * @param {string} statusId
   * @returns {Promise<TicketTypeRulesClientPayloadResponse>}
   */
  async getTicketTypeRulesClientPayload(
    ticketTypeId: string,
    statusId: string,
    signal?: AbortSignal
  ): Promise<TicketTypeRulesClientPayloadResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting ticket type rules client payload...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(
          environmentPassing,
          'tickets/types',
          `${ticketTypeId}/rules/client-payload`,
          apiVersion,
          'GET',
          [{ Key: 'statusId', Value: statusId }]
        );

        const data = await handleApiCall<TicketTypeRulesClientPayloadResponse>(() =>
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

  // ─────────────────────────────────────────────────────────────
  // Field Dependencies (Dropdown Dependencies Configuration)
  // ─────────────────────────────────────────────────────────────

  /**
   * Get field dependencies for a ticket type filtered by form
   * @param {string} ticketTypeId
   * @param {string} formId
   * @returns {Promise<FieldDependenciesResponse>}
   */
  async getFieldDependencies(ticketTypeId: string, formId: string, signal?: AbortSignal): Promise<FieldDependenciesResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(
          environmentPassing,
          'tickets/types',
          `${ticketTypeId}/field-dependencies`,
          apiVersion,
          'GET',
          [{ Key: 'formId', Value: formId }]
        );

        const data = await handleApiCall<FieldDependenciesResponse>(() =>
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
   * Create a new field dependency
   * @param {string} ticketTypeId
   * @param {CreateFieldDependencyRequest} request
   * @returns {Promise<FieldDependency>}
   */
  async createFieldDependency(ticketTypeId: string, request: CreateFieldDependencyRequest): Promise<FieldDependency> {
    return new Promise(async (resolve, reject) => {
      try {
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/field-dependencies`, true, apiVersion);

        const data = await handleApiCall<FieldDependency>(() =>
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
   * Update an existing field dependency
   * @param {string} ticketTypeId
   * @param {string} dependencyId
   * @param {UpdateFieldDependencyRequest} request
   * @returns {Promise<FieldDependency>}
   */
  async updateFieldDependency(ticketTypeId: string, dependencyId: string, request: UpdateFieldDependencyRequest): Promise<FieldDependency> {
    return new Promise(async (resolve, reject) => {
      try {
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/field-dependencies/${dependencyId}`, true, apiVersion);

        const data = await handleApiCall<FieldDependency>(() =>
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
   * Delete a field dependency
   * @param {string} ticketTypeId
   * @param {string} dependencyId
   * @returns {Promise<void>}
   */
  async deleteFieldDependency(ticketTypeId: string, dependencyId: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/field-dependencies/${dependencyId}`, true, apiVersion);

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
   * Get published form fields for dropdown dependency configuration
   * Only returns fields where inputTypeGroup is 'dropdown'
   * @param {string} ticketTypeId
   * @param {string} formId
   * @returns {Promise<PublishedFormFieldsResponse>}
   */
  async getPublishedFormFields(ticketTypeId: string, formId: string, signal?: AbortSignal): Promise<PublishedFormFieldsResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(
          environmentPassing,
          'tickets/types',
          `${ticketTypeId}/forms/published/fields`,
          apiVersion,
          'GET',
          [{ Key: 'formId', Value: formId }]
        );

        const data = await handleApiCall<PublishedFormFieldsResponse>(() =>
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
}

export const ticketTypesApi = new TicketTypesApi();