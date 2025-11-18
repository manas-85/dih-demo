import {createMultiOptionAPIString, getHeaders} from '@/lib/utils/api-url-create';
import {handleApiCall, handleApiError} from '@/lib/utils/axios-error-handler';
import {env} from '@/lib/utils/environment';
import axios from 'axios';
import {BulkDeleteAssetsRequest} from "@/types/assets";

class AssetsDeletionApi {


    /**
     * Bulk delete assets
     * POST /api/v1/assets/bulk-delete
     * @param {BulkDeleteAssetsRequest} request - Request containing array of asset IDs to delete
     * @returns {Promise<void>}
     */
    async bulkDeleteAssets(request: BulkDeleteAssetsRequest): Promise<void> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Bulk deleting assets...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'bulk-delete', apiVersion);

                await handleApiCall<void>(() =>
                    axios.post(apiURL, request, {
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
     * Delete single asset
     * DELETE /api/v1/assets/{assetId}
     * @param {string} assetId - Asset ID (Guid)
     * @returns {Promise<void>}
     */
    async deleteAsset(assetId: string): Promise<void> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Deleting asset...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', assetId, apiVersion);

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

export const assetsDeletionApi = new AssetsDeletionApi();
