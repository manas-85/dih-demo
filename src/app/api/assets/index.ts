import {createMultiOptionAPIString, getHeaders} from '@/lib/utils/api-url-create';
import {handleApiCall, handleApiError} from '@/lib/utils/axios-error-handler';
import {env} from '@/lib/utils/environment';
import axios from 'axios';
import {
    GetAssetsGridRequest,
    GetAssetsGridResponse,
    GetGridFilterOptionsResponse,
    GetFilterValuesResponse,
    BulkDeleteAssetsRequest
} from "@/types/assets";

class AssetsMainApi {

    /**
     * Get assets grid data with filtering and sorting
     * POST /api/v1/assets/grid
     * @param {GetAssetsGridRequest} request - Request containing sort and filter models
     * @returns {Promise<GetAssetsGridResponse>}
     */
    async getAssetsGrid(request: GetAssetsGridRequest): Promise<GetAssetsGridResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                // Validate request
                if (!request) {
                    reject(new Error('Request is required'));
                    return;
                }

                

                if (!request.filterModel.linkOperator || !['And', 'Or'].includes(request.filterModel.linkOperator)) {
                    reject(new Error('filterModel.linkOperator must be "And" or "Or"'));
                    return;
                }

                console.log('🔄 Fetching assets grid data...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                if (!environmentPassing) {
                    reject(new Error('API base URL is not configured'));
                    return;
                }

                const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'grid', apiVersion);

                const response = await handleApiCall<GetAssetsGridResponse>(() =>
                    axios.post(apiURL, request, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                // Validate response structure
                if (!response) {
                    reject(new Error('Empty response received from server'));
                    return;
                }

                if (!response.data || !Array.isArray(response.data)) {
                    reject(new Error('Invalid response format: data must be an array'));
                    return;
                }

                if (typeof response.totalCount !== 'number') {
                    reject(new Error('Invalid response format: totalCount must be a number'));
                    return;
                }

                console.log(`✅ Successfully fetched ${response.data.length} assets (${response.totalCount} total)`);

                resolve(response);
            } catch (error) {
                console.error('❌ Error fetching assets grid data:', error);
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Get grid filter options including column configurations
     * GET /api/v1/assets/grid/filter-options
     * @returns {Promise<GetGridFilterOptionsResponse>}
     */
    async getGridFilterOptions(): Promise<GetGridFilterOptionsResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Fetching assets grid filter options...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                if (!environmentPassing) {
                    reject(new Error('API base URL is not configured'));
                    return;
                }

                const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'grid/filter-options', apiVersion);

                const response = await handleApiCall<GetGridFilterOptionsResponse>(() =>
                    axios.get(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                // Validate response structure
                if (!response) {
                    reject(new Error('Empty response received from server'));
                    return;
                }

                if (!response.columns || !Array.isArray(response.columns)) {
                    reject(new Error('Invalid response format: columns must be an array'));
                    return;
                }

                console.log(`✅ Successfully fetched filter options for ${response.columns.length} columns`);

                resolve(response);
            } catch (error) {
                console.error('❌ Error fetching assets grid filter options:', error);
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Get filter values for a specific field
     * GET /api/v1/assets/grid/filter-values/{field}
     * @param {string} field - The field name to get filter values for
     * @returns {Promise<GetFilterValuesResponse>}
     */
    async getFilterValues(field: string): Promise<GetFilterValuesResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                if (!field) {
                    reject(new Error('Field parameter is required'));
                    return;
                }

                console.log(`🔄 Fetching filter values for field: ${field}`);

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                if (!environmentPassing) {
                    reject(new Error('API base URL is not configured'));
                    return;
                }

                const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', `grid/filter-values/${field}`, apiVersion);

                const response = await handleApiCall<GetFilterValuesResponse>(() =>
                    axios.get(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                // Validate response structure
                if (!response) {
                    reject(new Error('Empty response received from server'));
                    return;
                }

                if (!response.values || !Array.isArray(response.values)) {
                    reject(new Error('Invalid response format: values must be an array'));
                    return;
                }

                console.log(`✅ Successfully fetched ${response.values.length} filter values for field: ${field}`);

                resolve(response);
            } catch (error) {
                console.error(`❌ Error fetching filter values for field ${field}:`, error);
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Delete a single asset
     * DELETE /api/v1/assets/{assetId}
     * @param {string} assetId - The asset ID to delete
     * @returns {Promise<void>}
     */
    async deleteAsset(assetId: string): Promise<void> {
        return new Promise(async (resolve, reject) => {
            try {
                if (!assetId) {
                    reject(new Error('Asset ID is required'));
                    return;
                }

                console.log(`🔄 Deleting asset: ${assetId}`);

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                if (!environmentPassing) {
                    reject(new Error('API base URL is not configured'));
                    return;
                }

                const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', assetId, apiVersion);

                await handleApiCall<void>(() =>
                    axios.delete(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                console.log(`✅ Successfully deleted asset: ${assetId}`);

                resolve();
            } catch (error) {
                console.error(`❌ Error deleting asset ${assetId}:`, error);
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Delete multiple assets
     * POST /api/v1/assets/bulk-delete
     * @param {BulkDeleteAssetsRequest} request - Request containing asset IDs to delete
     * @returns {Promise<void>}
     */
    async bulkDeleteAssets(request: BulkDeleteAssetsRequest): Promise<void> {
        return new Promise(async (resolve, reject) => {
            try {
                if (!request || !request.assetIds || request.assetIds.length === 0) {
                    reject(new Error('Asset IDs are required'));
                    return;
                }

                console.log(`🔄 Bulk deleting ${request.assetIds.length} assets...`);

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                if (!environmentPassing) {
                    reject(new Error('API base URL is not configured'));
                    return;
                }

                const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'bulk-delete', apiVersion);

                await handleApiCall<void>(() =>
                    axios.post(apiURL, request, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                console.log(`✅ Successfully deleted ${request.assetIds.length} assets`);

                resolve();
            } catch (error) {
                console.error('❌ Error bulk deleting assets:', error);
                reject(handleApiError(error));
            }
        });
    }


}

export const assetsMainApi = new AssetsMainApi();
