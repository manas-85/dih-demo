import { createAPIString, createMultiOptionAPIStringNoMethodName, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import {
  TicketTypeRule,
  TicketTypeRuleWithVersions,
  GetTicketTypeRulesParams,
  CreateTicketTypeRuleRequest,
  CreateTicketTypeRuleResponse,
  UpdateTicketTypeRuleRequest,
} from '@/types/ticket-type-rules';

class AccessControlApi {
  /**
   * Get all rules for a ticket type with optional filters
   * @param {string} ticketTypeId
   * @param {GetTicketTypeRulesParams} params
   * @returns {Promise<TicketTypeRuleWithVersions[]>}
   */
  async getRules(ticketTypeId: string, params?: GetTicketTypeRulesParams, signal?: AbortSignal): Promise<TicketTypeRuleWithVersions[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting ticket rules...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const queryParams: { Key: string; Value: string | number | boolean | null }[] = [];
        if (params?.ruleType) queryParams.push({ Key: 'ruleType', Value: params.ruleType });
        if (params?.isActive !== undefined) queryParams.push({ Key: 'isActive', Value: params.isActive });

        const apiURL = createMultiOptionAPIStringNoMethodName(
          environmentPassing,
          `tickets/types/${ticketTypeId}/rules`,
          apiVersion,
          'GET',
          queryParams
        );

        const data = await handleApiCall<TicketTypeRuleWithVersions[]>(() =>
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
   * Create a new ticket rule
   * @param {string} ticketTypeId
   * @param {CreateTicketTypeRuleRequest} request
   * @returns {Promise<CreateTicketTypeRuleResponse>}
   */
  async createRule(ticketTypeId: string, request: CreateTicketTypeRuleRequest, signal?: AbortSignal): Promise<CreateTicketTypeRuleResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating ticket rule...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/rules`, false, apiVersion);

        const data = await handleApiCall<CreateTicketTypeRuleResponse>(() =>
          axios.post(apiURL, request, {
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
   * Update an existing ticket rule
   * @param {string} ticketTypeId
   * @param {string} ruleId
   * @param {UpdateTicketTypeRuleRequest} request
   * @returns {Promise<TicketTypeRule>}
   */
  async updateRule(ticketTypeId: string, ruleId: string, request: UpdateTicketTypeRuleRequest, signal?: AbortSignal): Promise<TicketTypeRule> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating ticket rule...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/rules/${ruleId}`, false, apiVersion);

        const data = await handleApiCall<TicketTypeRule>(() =>
          axios.put(apiURL, request, {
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
   * Delete a ticket rule (soft delete)
   * @param {string} ticketTypeId
   * @param {string} ruleId
   * @returns {Promise<void>}
   */
  async deleteRule(ticketTypeId: string, ruleId: string, signal?: AbortSignal): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting ticket rule...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/rules/${ruleId}`, false, apiVersion);

        await handleApiCall<void>(() =>
          axios.delete(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
            signal,
          })
        );

        resolve();
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }
}

export const accessControlApi = new AccessControlApi();
