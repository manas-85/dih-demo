import {createAPIString, createMultiOptionAPIString, getHeaders} from '@/lib/utils/api-url-create';
import {handleApiCall, handleApiError} from '@/lib/utils/axios-error-handler';
import {env} from '@/lib/utils/environment';
import axios from 'axios';
import {
    GetAssetsGridRequest,
    GetAssetsGridResponse,
    GetGridFilterOptionsResponse,
    GetFilterValuesResponse,
    BulkDeleteAssetsRequest,
    GetAssetMediaGridRequest,
    GetAssetMediaGridResponse,
    GetAssetMediaFilterOptionsResponse,
    GetAssetMediaFilterValuesRequest,
    GetAssetMediaFilterValuesResponse,
    AssetMediaDownloadResponse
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

    /**
     * Get asset media grid data with filtering and sorting
     * POST /api/v1/assets/{assetId}/media/grid
     * @param {string} assetId - The asset ID
     * @param {GetAssetMediaGridRequest} request - Request containing sort, filter models, and pagination
     * @returns {Promise<GetAssetMediaGridResponse>}
     */
    async getAssetMediaGrid(
        assetId: string,
        request: GetAssetMediaGridRequest = {}
    ): Promise<GetAssetMediaGridResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                if (!assetId) {
                    reject(new Error('Asset ID is required'));
                    return;
                }

                console.log(`🔄 Fetching asset media grid data for asset: ${assetId}`);

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                if (!environmentPassing) {
                    reject(new Error('API base URL is not configured'));
                    return;
                }

                const apiURL = createMultiOptionAPIString(
                    environmentPassing,
                    'assets',
                    `${assetId}/media/grid`,
                    apiVersion
                );

                const response = await handleApiCall<GetAssetMediaGridResponse>(() =>
                    axios.post(apiURL, request, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                if (!response) {
                    reject(new Error('Empty response received from server'));
                    return;
                }

                if (!response.data || !Array.isArray(response.data)) {
                    reject(new Error('Invalid response format: data must be an array'));
                    return;
                }

                console.log(`✅ Successfully fetched ${response.data.length} media files (${response.totalCount} total)`);

                resolve(response);
            } catch (error) {
                console.error(`❌ Error fetching asset media grid data for asset ${assetId}:`, error);
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Get asset media filter options
     * GET /api/v1/assets/{assetId}/media/grid/filter-options
     * @param {string} assetId - The asset ID
     * @returns {Promise<GetAssetMediaFilterOptionsResponse>}
     */
    async getAssetMediaFilterOptions(assetId: string): Promise<GetAssetMediaFilterOptionsResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                if (!assetId) {
                    reject(new Error('Asset ID is required'));
                    return;
                }

                console.log(`🔄 Fetching asset media filter options for asset: ${assetId}`);

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                if (!environmentPassing) {
                    reject(new Error('API base URL is not configured'));
                    return;
                }

                const apiURL = createMultiOptionAPIString(
                    environmentPassing,
                    'assets',
                    `${assetId}/media/grid/filter-options`,
                    apiVersion
                );

                const response = await handleApiCall<GetAssetMediaFilterOptionsResponse>(() =>
                    axios.get(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                if (!response) {
                    reject(new Error('Empty response received from server'));
                    return;
                }

                console.log(`✅ Successfully fetched asset media filter options`);

                resolve(response);
            } catch (error) {
                console.error(`❌ Error fetching asset media filter options for asset ${assetId}:`, error);
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Get asset media filter values for a specific field
     * GET /api/v1/assets/{assetId}/media/grid/filter-values/{field}
     * @param {string} assetId - The asset ID
     * @param {string} field - The field name to get filter values for
     * @param {GetAssetMediaFilterValuesRequest} request - Optional search and limit parameters
     * @returns {Promise<GetAssetMediaFilterValuesResponse>}
     */
    async getAssetMediaFilterValues(
        assetId: string,
        field: string,
        request: GetAssetMediaFilterValuesRequest = {}
    ): Promise<GetAssetMediaFilterValuesResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                if (!assetId) {
                    reject(new Error('Asset ID is required'));
                    return;
                }

                if (!field) {
                    reject(new Error('Field parameter is required'));
                    return;
                }

                console.log(`🔄 Fetching asset media filter values for field: ${field}`);

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                if (!environmentPassing) {
                    reject(new Error('API base URL is not configured'));
                    return;
                }

                // Build query string if search or limit is provided
                const queryParams = new URLSearchParams();
                if (request.search) {
                    queryParams.append('search', request.search);
                }
                if (request.limit) {
                    queryParams.append('limit', request.limit.toString());
                }

                const queryString = queryParams.toString();
                const baseURL = createMultiOptionAPIString(
                    environmentPassing,
                    'assets',
                    `${assetId}/media/grid/filter-values/${field}`,
                    apiVersion
                );
                const apiURL = queryString ? `${baseURL}?${queryString}` : baseURL;

                const response = await handleApiCall<GetAssetMediaFilterValuesResponse>(() =>
                    axios.get(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                if (!response) {
                    reject(new Error('Empty response received from server'));
                    return;
                }

                console.log(`✅ Successfully fetched ${response.values?.length || 0} filter values for field: ${field}`);

                resolve(response);
            } catch (error) {
                console.error(`❌ Error fetching asset media filter values for field ${field}:`, error);
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Download asset media files as ZIP
     * POST /api/v1/assets/{assetId}/media/download-zip
     * @param {string} fileIds - Comma-separated file IDs (optional)
     * @param {string} assetId - The asset ID
     * @returns {Promise<AssetMediaDownloadResponse>} Blob data for download
     */
    async assetMediaDownload(
        fileIds?: string,
        assetId?: string
    ): Promise<AssetMediaDownloadResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                if (!assetId) {
                    reject(new Error('Asset ID is required'));
                    return;
                }

                console.log(`🔄 Downloading asset media files for asset: ${assetId}`);

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                if (!environmentPassing) {
                    reject(new Error('API base URL is not configured'));
                    return;
                }

                const apiURL = createMultiOptionAPIString(
                    environmentPassing,
                    'assets',
                    `${assetId}/media/download-zip`,
                    apiVersion
                );

                const requestBody = {
                    fileIds: fileIds ? fileIds.split(',') : [null],
                };

                const response = await axios.post(apiURL, requestBody, {
                    timeout: parseInt(environmentTimeout),
                    headers: getHeaders(),
                    responseType: 'blob',
                });

                console.log(`✅ Successfully downloaded asset media files`);

                resolve(response.data as Blob);
            } catch (error) {
                console.error(`❌ Error downloading asset media files for asset ${assetId}:`, error);
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Export assets grid to Excel (Bulk Export)
     * POST /api/v1/assets/export
     * Supports both sync (< 10K records) and async (≥ 10K records) modes
     * @param {Object} request - Export request
     * @param {Object} request.gridRequest - Grid filters and sorting
     * @param {Object} [request.gridRequest.filterModel] - Filter conditions
     * @param {Array} [request.gridRequest.sortModel] - Sort configuration
     * @param {Object} [request.options] - Optional export configuration
     * @param {string[]} [request.options.selectedColumns] - Specific columns to export in display order (null = all)
     * @param {string[]} [request.options.selectedRowIds] - Selected row IDs to filter export
     * @param {string} [request.options.fileName] - Custom filename (without extension)
     * @param {boolean} [request.options.includeFilterSummary] - Include filter summary sheet (default: true)
     * @param {number} [request.options.timezoneOffsetMinutes] - Timezone offset for date formatting (defaults to browser timezone)
     * @returns {Promise<Object>} Response with mode ('sync' or 'async'), fileContents (sync) or jobId (async)
     */
    async exportAssetsGrid(request: {
        gridRequest: {
            filterModel?: any;
            sortModel?: any[];
            pageNumber?: number;
            pageSize?: number;
            globalSearch?: string;
        };
        options?: {
            selectedColumns?: string[];
            fileName?: string;
            includeFilterSummary?: boolean;
            timezoneOffsetMinutes?: number;
        };
    }): Promise<{
        mode: 'sync' | 'async';
        fileContents?: string; // Base64-encoded (sync mode only)
        fileName?: string; // Sync mode only
        contentType?: string; // Sync mode only
        totalRecords?: number; // Sync mode only
        jobId?: string; // Async mode only
        statusUrl?: string; // Async mode only
        estimatedSeconds?: number; // Async mode only
    }> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Exporting assets grid...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                if (!environmentPassing) {
                    reject(new Error('API base URL is not configured'));
                    return;
                }

                // Prepare the export request with timezone
                const exportRequest = { ...request };

                // Ensure timezoneOffsetMinutes is always sent (default to browser timezone if not provided)
                if (!exportRequest.options) {
                    exportRequest.options = {};
                }
                if (exportRequest.options.timezoneOffsetMinutes === undefined || exportRequest.options.timezoneOffsetMinutes === null) {
                    exportRequest.options.timezoneOffsetMinutes = new Date().getTimezoneOffset();
                }

                const apiURL = createAPIString(environmentPassing, 'assets', 'export', true, apiVersion);

                const response = await handleApiCall<any>(() =>
                    axios.post(apiURL, exportRequest, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                // Validate response
                if (!response) {
                    reject(new Error('Empty response received from server'));
                    return;
                }

                if (!response.mode || !['sync', 'async'].includes(response.mode)) {
                    reject(new Error('Invalid response format: mode must be "sync" or "async"'));
                    return;
                }

                console.log(`✅ Successfully initiated export (mode: ${response.mode})`);

                resolve(response);
            } catch (error) {
                console.error('❌ Error exporting assets grid:', error);
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Poll export job status (Async exports only)
     * GET /api/v1/assets/export/{jobId}/status
     * @param {string} jobId - The export job ID
     * @returns {Promise<Object>} Status response with progress and file URL when completed
     */
    async pollExportStatus(jobId: string): Promise<{
        status: 'queued' | 'processing' | 'completed' | 'failed' | 'expired';
        progress: number; // 0-100
        message?: string;
        fileUrl?: string; // Download URL (only when completed)
        errorMessage?: string; // Error details (only when failed)
    }> {
        return new Promise(async (resolve, reject) => {
            try {
                if (!jobId) {
                    reject(new Error('Job ID is required'));
                    return;
                }

                console.log(`🔄 Polling export status for job: ${jobId}`);

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                if (!environmentPassing) {
                    reject(new Error('API base URL is not configured'));
                    return;
                }

                const apiURL = createAPIString(
                    environmentPassing,
                    'assets',
                    `export/${jobId}/status`,
                    false,
                    apiVersion
                );

                const response = await handleApiCall<any>(() =>
                    axios.get(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                // Validate response
                if (!response) {
                    reject(new Error('Empty response received from server'));
                    return;
                }

                if (!response.status) {
                    reject(new Error('Invalid response format: status is required'));
                    return;
                }

                resolve(response);
            } catch (error) {
                console.error(`❌ Error polling export status for job ${jobId}:`, error);
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Download export file (Async exports only)
     * GET /api/v1/assets/export/{jobId}/file
     * @param {string} jobId - The export job ID
     * @returns {Promise<Blob>} Excel file blob
     */
    async downloadExportFile(jobId: string): Promise<Blob> {
        return new Promise(async (resolve, reject) => {
            try {
                if (!jobId) {
                    reject(new Error('Job ID is required'));
                    return;
                }

                console.log(`🔄 Downloading export file for job: ${jobId}`);

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                if (!environmentPassing) {
                    reject(new Error('API base URL is not configured'));
                    return;
                }

                const apiURL = createAPIString(
                    environmentPassing,
                    'assets',
                    `export/${jobId}/file`,
                    false,
                    apiVersion
                );

                const response = await axios.get(apiURL, {
                    headers: getHeaders(),
                    responseType: 'blob',
                });

                // Validate response
                if (!response.data) {
                    reject(new Error('Empty response received from server'));
                    return;
                }

                console.log(`✅ Successfully downloaded export file`);

                resolve(response.data as Blob);
            } catch (error) {
                console.error(`❌ Error downloading export file for job ${jobId}:`, error);
                reject(handleApiError(error));
            }
        });
    }
}

export const assetsMainApi = new AssetsMainApi();
