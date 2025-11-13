import { createMultiOptionAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiCall, handleApiError } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import {
  AssetStatusCategory,
  AssetStatusesResponse,
  CreateAssetStatusRequest,
  CreateAssetStatusResponse,
  UpdateAssetStatusRequest,
  ReorderAssetStatusesRequest,
  BulkUpdateAssetStatusesRequest,
  BulkUpdateAssetStatusesResponse,
} from '@/types/asset-statuses-transitions';

class AssetStatusesApi {
  /**
   * Get all asset status categories
   * GET /api/v1/assets/status-categories
   * @returns {Promise<AssetStatusCategory[]>}
   */
  async getAllStatusCategories(): Promise<AssetStatusCategory[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting all asset status categories...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'status-categories', apiVersion);

        const data = await handleApiCall<AssetStatusCategory[]>(() =>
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
   * Get global asset statuses
   * GET /api/v1/assets/statuses
   * @returns {Promise<AssetStatusesResponse>}
   */
  async getGlobalAssetStatuses(): Promise<AssetStatusesResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting global asset statuses...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'statuses', apiVersion);

        const data = await handleApiCall<AssetStatusesResponse>(() =>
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
   * Create asset status
   * POST /api/v1/assets/statuses
   * @param {CreateAssetStatusRequest} request
   * @returns {Promise<CreateAssetStatusResponse>}
   */
  async createAssetStatus(request: CreateAssetStatusRequest): Promise<CreateAssetStatusResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating asset status...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'statuses', apiVersion);

        const data = await handleApiCall<CreateAssetStatusResponse>(() =>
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
   * Update asset status
   * PUT /api/v1/assets/statuses/{statusId}
   * @param {string} statusId
   * @param {UpdateAssetStatusRequest} request
   * @returns {Promise<void>}
   */
  async updateAssetStatus(statusId: string, request: UpdateAssetStatusRequest): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating asset status...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', `statuses/${statusId}`, apiVersion);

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
   * Delete asset status
   * DELETE /api/v1/assets/statuses/{statusId}
   * @param {string} statusId
   * @returns {Promise<void>}
   */
  async deleteAssetStatus(statusId: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting asset status...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', `statuses/${statusId}`, apiVersion);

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
   * Reorder asset statuses
   * PUT /api/v1/assets/statuses/reorder
   * @param {ReorderAssetStatusesRequest} request
   * @returns {Promise<void>}
   */
  async reorderAssetStatuses(request: ReorderAssetStatusesRequest): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Reordering asset statuses...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'statuses/reorder', apiVersion);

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
   * Bulk update asset statuses
   * PATCH /api/v1/assets/statuses/bulk
   * @param {BulkUpdateAssetStatusesRequest} request
   * @returns {Promise<BulkUpdateAssetStatusesResponse>}
   */
  async bulkUpdateAssetStatuses(request: BulkUpdateAssetStatusesRequest): Promise<BulkUpdateAssetStatusesResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Bulk updating asset statuses...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'statuses/bulk', apiVersion);

        const data = await handleApiCall<BulkUpdateAssetStatusesResponse>(() =>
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

export const assetStatusesApi = new AssetStatusesApi();

