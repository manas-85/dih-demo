import { createMultiOptionAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiCall, handleApiError } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import {
  AssetSummaryResponse,
  ChangeAssetStatusRequest,
  ChangeAssetStatusResponse,
  GetLinkedTicketsRequest,
  GetLinkedTicketsResponse,
  LinkTicketsToAssetRequest,
  LinkTicketsToAssetResponse,
  UnlinkTicketsFromAssetRequest,
  UnlinkTicketsFromAssetResponse,
} from '@/types/assets';

class AssetSummaryAPI {
  /**
   * Get asset summary
   * GET /api/v1/assets/{assetId}/summary
   * @param {string} assetId - Asset ID (Guid)
   * @returns {Promise<AssetSummaryResponse>}
   */
  async getAssetSummary(assetId: string): Promise<AssetSummaryResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Fetching asset summary...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', `${assetId}/summary`, apiVersion);

        const response = await handleApiCall<AssetSummaryResponse>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(response);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Change asset status
   * POST /api/v1/assets/{assetId}/status-change
   * @param {string} assetId - Asset ID (Guid)
   * @param {ChangeAssetStatusRequest} request - Request containing new status ID and optional comments
   * @returns {Promise<ChangeAssetStatusResponse>}
   */
  async changeAssetStatus(assetId: string, request: ChangeAssetStatusRequest): Promise<ChangeAssetStatusResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Changing asset status...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', `${assetId}/status-change`, apiVersion);

        const response = await handleApiCall<ChangeAssetStatusResponse>(() =>
          axios.post(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(response);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Get linked tickets
   * GET /api/v1/assets/{assetId}/linked-tickets
   * @param {string} assetId - Asset ID (Guid)
   * @param {GetLinkedTicketsRequest} request - Request containing pagination parameters
   * @returns {Promise<GetLinkedTicketsResponse>}
   */
  async getLinkedTickets(assetId: string, request: GetLinkedTicketsRequest = {}): Promise<GetLinkedTicketsResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Fetching linked tickets...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const queryParams: Array<{ Key: string; Value: string | number }> = [];
        if (request.page !== undefined) {
          queryParams.push({ Key: 'page', Value: request.page });
        }
        if (request.pageSize !== undefined) {
          queryParams.push({ Key: 'pageSize', Value: request.pageSize });
        }

        const apiURL = createMultiOptionAPIString(
          environmentPassing,
          'assets',
          `${assetId}/linked-tickets`,
          apiVersion,
          'GET',
          queryParams
        );

        const response = await handleApiCall<GetLinkedTicketsResponse>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(response);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Link tickets to asset
   * POST /api/v1/assets/{assetId}/link-tickets
   * @param {string} assetId - Asset ID (Guid)
   * @param {LinkTicketsToAssetRequest} request - Request containing ticket IDs and optional reason/notes
   * @returns {Promise<LinkTicketsToAssetResponse>}
   */
  async linkTicketsToAsset(assetId: string, request: LinkTicketsToAssetRequest): Promise<LinkTicketsToAssetResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Linking tickets to asset...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', `${assetId}/link-tickets`, apiVersion);

        const response = await handleApiCall<LinkTicketsToAssetResponse>(() =>
          axios.post(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(response);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Unlink tickets from asset
   * POST /api/v1/assets/{assetId}/unlink-tickets
   * @param {string} assetId - Asset ID (Guid)
   * @param {UnlinkTicketsFromAssetRequest} request - Request containing link IDs
   * @returns {Promise<UnlinkTicketsFromAssetResponse>}
   */
  async unlinkTicketsFromAsset(
    assetId: string,
    request: UnlinkTicketsFromAssetRequest
  ): Promise<UnlinkTicketsFromAssetResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Unlinking tickets from asset...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', `${assetId}/unlink-tickets`, apiVersion);

        const response = await handleApiCall<UnlinkTicketsFromAssetResponse>(() =>
          axios.post(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(response);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }
}

export const assetSummaryAPI = new AssetSummaryAPI();
