import {
    createMultiOptionAPIString,
    createMultiOptionAPIStringNoMethodName,
    getHeaders
} from '@/lib/utils/api-url-create';
import {handleApiCall, handleApiError} from '@/lib/utils/axios-error-handler';
import {env} from '@/lib/utils/environment';
import axios from 'axios';
import {
    AssetTypeFormConfiguration,
    CreateAssetRequest,
    CreateAssetResponse,
    DropdownValue,
    GetAssetResponse, UpdateAssetRequest, UpdateAssetResponse
} from "@/types/assets";


class AssetsCreationAPI {

    /**
     * Get form configuration for an asset type
     * GET /api/v1/assets/types/{assetTypeId}/form-configuration
     * @param {string} assetTypeId - Asset Type ID (Guid)
     * @returns {Promise<AssetTypeFormConfiguration>}
     */
    async getAssetTypeFormConfiguration(assetTypeId: string): Promise<AssetTypeFormConfiguration> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Fetching asset type form configuration...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const methodName = `types/${assetTypeId}/form-configuration`;
                const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', methodName, apiVersion);

                const response = await handleApiCall<AssetTypeFormConfiguration>(() =>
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
     * Get dropdown values for a field template
     * GET /api/v1/assets/types/{assetTypeId}/fields/{fieldTemplateId}/dropdown-values
     * @param {string} assetTypeId - Asset Type ID (Guid)
     * @param {string} fieldTemplateId - Field Template ID (Guid)
     * @returns {Promise<DropdownValue[]>}
     */
    async getFieldDropdownValues(assetTypeId: string, fieldTemplateId: string): Promise<DropdownValue[]> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Fetching dropdown values...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const methodName = `types/${assetTypeId}/fields/${fieldTemplateId}/dropdown-values`;
                const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', methodName, apiVersion);

                const response = await handleApiCall<DropdownValue[]>(() =>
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
     * Get asset by ID
     * GET /api/v1/assets/{assetId}
     * @param {string} assetId - Asset ID (Guid)
     * @returns {Promise<GetAssetResponse>}
     */
    async getAsset(assetId: string): Promise<GetAssetResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Fetching asset...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', assetId, apiVersion);

                const response = await handleApiCall<GetAssetResponse>(() =>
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
     * Create asset
     * POST /api/v1/assets
     * @param {CreateAssetRequest} request - Request containing asset type, location, and field responses
     * @returns {Promise<CreateAssetResponse>}
     */
    async createAsset(request: CreateAssetRequest): Promise<CreateAssetResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Creating asset...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'assets', apiVersion);

                const response = await handleApiCall<CreateAssetResponse>(() =>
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
     * Update asset
     * PATCH /api/v1/assets/{assetId}
     * @param {string} assetId - Asset ID (Guid)
     * @param {UpdateAssetRequest} request - Request containing field responses to update
     * @returns {Promise<UpdateAssetResponse>}
     */
    async updateAsset(assetId: string, request: UpdateAssetRequest): Promise<UpdateAssetResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Updating asset...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', assetId, apiVersion);

                const response = await handleApiCall<UpdateAssetResponse>(() =>
                    axios.patch(apiURL, request, {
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

export const assetsCreationAPI = new AssetsCreationAPI();
