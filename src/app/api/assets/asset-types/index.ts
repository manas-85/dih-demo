import { createMultiOptionAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiCall, handleApiError } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import { AssetType, CreateAssetTypeRequest, CreateAssetTypeResponse, UpdateAssetTypeRequest } from '@/types/asset-types';

class AssetTypesApi {
  /**
   * Get all asset types
   * GET /api/v1/assets/types
   * @returns {Promise<AssetType[]>}
   */
  async getAllAssetTypes(): Promise<AssetType[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting all asset types...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'types', apiVersion);

        const data = await handleApiCall<AssetType[]>(() =>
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
   * Create a new asset type
   * POST /api/v1/assets/types
   * @param {CreateAssetTypeRequest} request
   * @returns {Promise<CreateAssetTypeResponse>}
   */
  async createAssetType(request: CreateAssetTypeRequest): Promise<CreateAssetTypeResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating asset type...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'types', apiVersion);

        const data = await handleApiCall<CreateAssetTypeResponse>(() =>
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
   * Update an existing asset type
   * PUT /api/v1/assets/types/{id}
   * @param {string} id
   * @param {UpdateAssetTypeRequest} request
   * @returns {Promise<void>}
   */
  async updateAssetType(id: string, request: UpdateAssetTypeRequest): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating asset type...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', `types/${id}`, apiVersion);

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
   * Get asset type by ID
   * GET /api/v1/assets/types/{id}
   * @param {string} id
   * @returns {Promise<AssetType>}
   */
  async getAssetTypeById(id: string): Promise<AssetType> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting asset type by ID...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', `types/${id}`, apiVersion);

        const data = await handleApiCall<AssetType>(() =>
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
   * Delete an asset type
   * DELETE /api/v1/assets/types/{id}
   * @param {string} id
   * @returns {Promise<void>}
   */
  async deleteAssetType(id: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting asset type...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', `types/${id}`, apiVersion);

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

export const assetTypesApi = new AssetTypesApi();

