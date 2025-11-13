import { createMultiOptionAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiCall, handleApiError } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import {
  AssetTypeConfigurationResponse,
  UpdateAssetTypeConfigurationRequest,
  UpdateAssetTypeConfigurationResponse,
} from '@/types/asset-type-configuration';

class AssetTypeConfigurationApi {
  /**
   * Get asset type configuration
   * GET /api/v1/assets/types/{id}/configuration
   * @param {string} assetTypeId
   * @returns {Promise<AssetTypeConfigurationResponse>}
   */
  async getAssetTypeConfiguration(assetTypeId: string): Promise<AssetTypeConfigurationResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting asset type configuration...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', `types/${assetTypeId}/configuration`, apiVersion);

        const data = await handleApiCall<AssetTypeConfigurationResponse>(() =>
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
   * Update asset type configuration
   * PUT /api/v1/assets/types/{id}/configuration
   * @param {string} assetTypeId
   * @param {UpdateAssetTypeConfigurationRequest} request
   * @returns {Promise<UpdateAssetTypeConfigurationResponse>}
   */
  async updateAssetTypeConfiguration(
    assetTypeId: string,
    request: UpdateAssetTypeConfigurationRequest
  ): Promise<UpdateAssetTypeConfigurationResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating asset type configuration...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', `types/${assetTypeId}/configuration`, apiVersion);

        const data = await handleApiCall<UpdateAssetTypeConfigurationResponse>(() =>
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
}

export const assetTypeConfigurationApi = new AssetTypeConfigurationApi();

