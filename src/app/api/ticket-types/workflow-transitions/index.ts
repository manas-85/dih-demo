import { createAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import { 
  WorkflowTransitionsResponse, 
  CreateWorkflowTransitionsRequest, 
  CreateWorkflowTransitionsResponse, 
  UpdateWorkflowTransitionsRequest, 
  BulkUpdateTransitionsRequest, 
  BulkUpdateTransitionsResponse 
} from '@/types/ticket-types';

class WorkflowTransitionsApi {
  /**
   * Get workflow transitions
   * @param {string} ticketTypeId
   * @returns {Promise<WorkflowTransitionsResponse>}
   */
  async getWorkflowTransitions(ticketTypeId: string): Promise<WorkflowTransitionsResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting workflow transitions...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/transitions`, false, apiVersion);

        const data = await handleApiCall<WorkflowTransitionsResponse>(() =>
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
   * Create workflow transitions
   * @param {string} ticketTypeId
   * @param {CreateWorkflowTransitionsRequest} request
   * @returns {Promise<CreateWorkflowTransitionsResponse>}
   */
  async createWorkflowTransitions(ticketTypeId: string, request: CreateWorkflowTransitionsRequest): Promise<CreateWorkflowTransitionsResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating workflow transitions...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/transitions`, false, apiVersion);

        const data = await handleApiCall<CreateWorkflowTransitionsResponse>(() =>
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
   * Update workflow transitions
   * @param {string} ticketTypeId
   * @param {string} fromStatusId
   * @param {UpdateWorkflowTransitionsRequest} request
   * @returns {Promise<void>}
   */
  async updateWorkflowTransitions(ticketTypeId: string, fromStatusId: string, request: UpdateWorkflowTransitionsRequest): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating workflow transitions...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/transitions/${fromStatusId}`, false, apiVersion);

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
   * Delete workflow transition
   * @param {string} ticketTypeId
   * @param {string} fromStatusId
   * @param {string} toStatusId
   * @returns {Promise<void>}
   */
  async deleteWorkflowTransition(ticketTypeId: string, fromStatusId: string, toStatusId: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting workflow transition...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/transitions/${fromStatusId}/to/${toStatusId}`, false, apiVersion);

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
   * Bulk update workflow transitions
   * @param {string} ticketTypeId
   * @param {BulkUpdateTransitionsRequest} request
   * @returns {Promise<BulkUpdateTransitionsResponse>}
   */
  async bulkUpdateWorkflowTransitions(ticketTypeId: string, request: BulkUpdateTransitionsRequest): Promise<BulkUpdateTransitionsResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Bulk updating workflow transitions...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/transitions/bulk`, false, apiVersion);

        const data = await handleApiCall<BulkUpdateTransitionsResponse>(() =>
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
}

export const workflowTransitionsApi = new WorkflowTransitionsApi();
