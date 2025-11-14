import { createMultiOptionAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiCall, handleApiError } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import {
  PartDefinition,
  CreatePartDefinitionRequest,
  CreatePartDefinitionResponse,
  UpdatePartDefinitionRequest,
} from '@/types/part-definitions';

class PartDefinitionsApi {
  /**
   * Get part definitions by asset type
   * GET /api/v1/assets/types/{assetTypeId}/part-definitions
   * @param {string} assetTypeId - Asset type ID (Guid)
   * @param {boolean} includeInactive - Include inactive part definitions (default: false)
   * @returns {Promise<PartDefinition[]>}
   */
  async getPartDefinitionsByAssetType(
    assetTypeId: string,
    includeInactive: boolean = false
  ): Promise<PartDefinition[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting part definitions by asset type...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(
          environmentPassing,
          'assets',
          `types/${assetTypeId}/part-definitions`,
          apiVersion,
          'GET',
          [{ Key: 'includeInactive', Value: includeInactive }]
        );

        const data = await handleApiCall<PartDefinition[]>(() =>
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
   * Create part definition
   * POST /api/v1/assets/types/{assetTypeId}/part-definitions
   * @param {string} assetTypeId - Asset type ID (Guid)
   * @param {CreatePartDefinitionRequest} request
   * @returns {Promise<CreatePartDefinitionResponse>}
   */
  async createPartDefinition(
    assetTypeId: string,
    request: CreatePartDefinitionRequest
  ): Promise<CreatePartDefinitionResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating part definition...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(
          environmentPassing,
          'assets',
          `types/${assetTypeId}/part-definitions`,
          apiVersion
        );

        const data = await handleApiCall<CreatePartDefinitionResponse>(() =>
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
   * Update part definition
   * PUT /api/v1/assets/types/{assetTypeId}/part-definitions/{id}
   * @param {string} assetTypeId - Asset type ID (Guid)
   * @param {string} id - Part definition ID (Guid)
   * @param {UpdatePartDefinitionRequest} request
   * @returns {Promise<void>}
   */
  async updatePartDefinition(
    assetTypeId: string,
    id: string,
    request: UpdatePartDefinitionRequest
  ): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating part definition...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(
          environmentPassing,
          'assets',
          `types/${assetTypeId}/part-definitions/${id}`,
          apiVersion
        );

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
   * Delete part definition
   * DELETE /api/v1/assets/types/{assetTypeId}/part-definitions/{id}
   * @param {string} assetTypeId - Asset type ID (Guid)
   * @param {string} id - Part definition ID (Guid)
   * @returns {Promise<void>}
   */
  async deletePartDefinition(assetTypeId: string, id: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting part definition...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(
          environmentPassing,
          'assets',
          `types/${assetTypeId}/part-definitions/${id}`,
          apiVersion
        );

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

export const partDefinitionsApi = new PartDefinitionsApi();
