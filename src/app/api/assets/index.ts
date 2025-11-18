import {createMultiOptionAPIString, getHeaders} from '@/lib/utils/api-url-create';
import {handleApiCall, handleApiError} from '@/lib/utils/axios-error-handler';
import {env} from '@/lib/utils/environment';
import axios from 'axios';
import { GetAssetsGridRequest, GetAssetsGridResponse} from "@/types/assets";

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

    
}

export const assetsMainApi = new AssetsMainApi();
