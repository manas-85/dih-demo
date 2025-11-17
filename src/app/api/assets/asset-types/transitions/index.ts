import { createMultiOptionAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiCall, handleApiError } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import {
  AssetWorkflowTransitionsResponse,
  CreateAssetWorkflowTransitionsRequest,
  CreateAssetWorkflowTransitionsResponse,
  UpdateAssetWorkflowTransitionsRequest,
  BulkUpdateAssetWorkflowTransitionsRequest,
  BulkUpdateAssetWorkflowTransitionsResponse,
} from '@/types/asset-statuses-transitions';

class AssetWorkflowTransitionsApi {
  /**
   * Get global asset workflow transitions
   * GET /api/v1/assets/statuses/transitions
   * @returns {Promise<AssetWorkflowTransitionsResponse>}
   */
  async getGlobalAssetWorkflowTransitions(): Promise<AssetWorkflowTransitionsResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting global asset workflow transitions...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'statuses/transitions', apiVersion);

        const data = await handleApiCall<AssetWorkflowTransitionsResponse>(() =>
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
   * Create asset workflow transitions
   * POST /api/v1/assets/statuses/transitions
   * @param {CreateAssetWorkflowTransitionsRequest} request
   * @returns {Promise<CreateAssetWorkflowTransitionsResponse>}
   */
  async createAssetWorkflowTransitions(request: CreateAssetWorkflowTransitionsRequest): Promise<CreateAssetWorkflowTransitionsResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating asset workflow transitions...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'statuses/transitions', apiVersion);

        const data = await handleApiCall<CreateAssetWorkflowTransitionsResponse>(() =>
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
   * Update asset workflow transitions
   * PUT /api/v1/assets/statuses/transitions/{fromStatusId}
   * @param {string} fromStatusId
   * @param {UpdateAssetWorkflowTransitionsRequest} request
   * @returns {Promise<void>}
   */
  async updateAssetWorkflowTransitions(fromStatusId: string, request: UpdateAssetWorkflowTransitionsRequest): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating asset workflow transitions...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', `statuses/transitions/${fromStatusId}`, apiVersion);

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
   * Delete asset workflow transition
   * DELETE /api/v1/assets/statuses/transitions/{fromStatusId}/to/{toStatusId}
   * @param {string} fromStatusId
   * @param {string} toStatusId
   * @returns {Promise<void>}
   */
  async deleteAssetWorkflowTransition(fromStatusId: string, toStatusId: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting asset workflow transition...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', `statuses/transitions/${fromStatusId}/to/${toStatusId}`, apiVersion);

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
   * Bulk update asset workflow transitions
   * PATCH /api/v1/assets/statuses/transitions/bulk
   * @param {BulkUpdateAssetWorkflowTransitionsRequest} request
   * @returns {Promise<BulkUpdateAssetWorkflowTransitionsResponse>}
   */
  async bulkUpdateAssetWorkflowTransitions(request: BulkUpdateAssetWorkflowTransitionsRequest): Promise<BulkUpdateAssetWorkflowTransitionsResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Bulk updating asset workflow transitions...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'statuses/transitions/bulk', apiVersion);

        const data = await handleApiCall<BulkUpdateAssetWorkflowTransitionsResponse>(() =>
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

export const assetWorkflowTransitionsApi = new AssetWorkflowTransitionsApi();

