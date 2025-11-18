import { createAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import {
  GetAssetHistoryRequest,
  GetAssetHistoryResponse,
  ExportAssetHistoryRequest,
} from '@/types/assets';

/**
 * Asset Activity History API Service
 */
class AssetActivityLogApi {
  /**
   * Get asset history/activity log
   * GET /api/v1/assets/{assetId}/history
   * @param {GetAssetHistoryRequest} request - The request parameters
   * @returns {Promise<GetAssetHistoryResponse>}
   */
  async getAssetHistory(request: GetAssetHistoryRequest): Promise<GetAssetHistoryResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting asset history...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        // Build query parameters
        const queryParams = new URLSearchParams();
        if (request.page !== undefined) queryParams.append('page', request.page.toString());
        if (request.pageSize !== undefined) queryParams.append('pageSize', request.pageSize.toString());
        if (request.timezoneOffsetMinutes !== undefined)
          queryParams.append('timezoneOffsetMinutes', request.timezoneOffsetMinutes.toString());
        if (request.sortDescending !== undefined)
          queryParams.append('sortDescending', request.sortDescending.toString());
        if (request.searchTerm) queryParams.append('searchTerm', request.searchTerm);
        if (request.categoryFilter) queryParams.append('categoryFilter', request.categoryFilter);
        if (request.sortBy) queryParams.append('sortBy', request.sortBy);

        const queryString = queryParams.toString();
        const apiURL =
          createAPIString(environmentPassing, 'assets', `${request.assetId}/history`, false, apiVersion) +
          (queryString ? `?${queryString}` : '');

        const data = await handleApiCall<GetAssetHistoryResponse>(() =>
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
   * Export asset history as Excel file
   * GET /api/v1/assets/{assetId}/history/export
   * @param {ExportAssetHistoryRequest} request - The request parameters
   * @returns {Promise<Blob>} - Binary Excel file data
   */
  async exportAssetHistory(request: ExportAssetHistoryRequest): Promise<Blob> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Exporting asset history...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        // Build query parameters
        const queryParams = new URLSearchParams();
        if (request.searchTerm) queryParams.append('searchTerm', request.searchTerm);
        if (request.categoryFilter) queryParams.append('categoryFilter', request.categoryFilter);
        if (request.timezoneOffsetMinutes !== undefined)
          queryParams.append('timezoneOffsetMinutes', request.timezoneOffsetMinutes.toString());

        const queryString = queryParams.toString();
        const apiURL =
          createAPIString(environmentPassing, 'assets', `${request.assetId}/history/export`, false, apiVersion) +
          (queryString ? `?${queryString}` : '');

        const response = await axios.get(apiURL, {
          timeout: parseInt(environmentTimeout),
          headers: getHeaders(),
          responseType: 'blob', // Important for Excel file download
        });

        resolve(response.data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }
}

export const assetActivityLogApi = new AssetActivityLogApi();

