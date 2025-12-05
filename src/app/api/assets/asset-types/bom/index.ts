import { createMultiOptionAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiCall, handleApiError } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import {
  BOM,
  BOMType,
  BOMMaterial,
  BOMStatus,
  ChangeBOMStatusResponse,
  CreateBOMRequest,
  CreateBOMResponse,
  CreateBOMTypeRequest,
  CreateBOMTypeResponse,
  CreateBOMMaterialRequest,
  CreateBOMMaterialResponse,
  UpdateBOMRequest,
  UpdateBOMMaterialRequest,
} from '@/types/bom';

class BOMApi {
  /**
   * Create BOM type
   * POST /api/v1/assets/bom-types
   * @param {CreateBOMTypeRequest} request
   * @returns {Promise<CreateBOMTypeResponse>}
   */
  async createBOMType(request: CreateBOMTypeRequest): Promise<CreateBOMTypeResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating BOM type...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'bom-types', apiVersion);

        const data = await handleApiCall<CreateBOMTypeResponse>(() =>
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
   * Get all BOM types
   * GET /api/v1/assets/bom-types
   * @returns {Promise<BOMType[]>}
   */
  async getBOMTypes(): Promise<BOMType[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting BOM types...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'bom-types', apiVersion);

        const data = await handleApiCall<BOMType[]>(() =>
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
   * Create BOM
   * POST /api/v1/assets/boms
   * @param {CreateBOMRequest} request
   * @returns {Promise<CreateBOMResponse>}
   */
  async createBOM(request: CreateBOMRequest): Promise<CreateBOMResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating BOM...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'boms', apiVersion);

        const data = await handleApiCall<CreateBOMResponse>(() =>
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
   * Update BOM
   * PUT /api/v1/assets/boms/{id}
   * @param {string} id
   * @param {UpdateBOMRequest} request
   * @returns {Promise<void>}
   */
  async updateBOM(id: string, request: UpdateBOMRequest): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('✏️ Updating BOM...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = `${createMultiOptionAPIString(environmentPassing, 'assets', 'boms', apiVersion)}/${id}`;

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
   * Get all BOMs
   * GET /api/v1/assets/boms
   * @returns {Promise<BOM[]>}
   */
  async getBOMs(): Promise<BOM[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting BOMs...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'boms', apiVersion);

        const data = await handleApiCall<BOM[]>(() =>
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
   * Delete BOM
   * DELETE /api/v1/assets/boms/{id}
   * @param {string} id
   * @returns {Promise<void>}
   */
  async deleteBOM(id: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🗑️ Deleting BOM...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = `${createMultiOptionAPIString(environmentPassing, 'assets', 'boms', apiVersion)}/${id}`;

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

  /**
   * Get BOM materials
   * GET /api/v1/assets/boms/{bomId}/materials
   * @param {string} bomId
   * @returns {Promise<BOMMaterial[]>}
   */
  async getBOMMaterials(bomId: string): Promise<BOMMaterial[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting BOM materials...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = `${createMultiOptionAPIString(environmentPassing, 'assets', 'boms', apiVersion)}/${bomId}/materials`;

        const data = await handleApiCall<BOMMaterial[]>(() =>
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
   * Add material to BOM
   * POST /api/v1/assets/boms/{bomId}/materials
   * @param {string} bomId
   * @param {CreateBOMMaterialRequest} request
   * @returns {Promise<CreateBOMMaterialResponse>}
   */
  async createBOMMaterial(bomId: string, request: CreateBOMMaterialRequest): Promise<CreateBOMMaterialResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('➕ Adding material to BOM...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = `${createMultiOptionAPIString(environmentPassing, 'assets', 'boms', apiVersion)}/${bomId}/materials`;

        const data = await handleApiCall<CreateBOMMaterialResponse>(() =>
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
   * Update BOM material
   * PUT /api/v1/assets/boms/{bomId}/materials/{materialId}
   * @param {string} bomId
   * @param {string} materialId
   * @param {UpdateBOMMaterialRequest} request
   * @returns {Promise<void>}
   */
  async updateBOMMaterial(bomId: string, materialId: string, request: UpdateBOMMaterialRequest): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('✏️ Updating BOM material...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = `${createMultiOptionAPIString(environmentPassing, 'assets', 'boms', apiVersion)}/${bomId}/materials/${materialId}`;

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
   * Delete BOM material
   * DELETE /api/v1/assets/boms/{bomId}/materials/{materialId}
   * @param {string} bomId
   * @param {string} materialId
   * @returns {Promise<void>}
   */
  async deleteBOMMaterial(bomId: string, materialId: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🗑️ Deleting BOM material...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = `${createMultiOptionAPIString(environmentPassing, 'assets', 'boms', apiVersion)}/${bomId}/materials/${materialId}`;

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

  /**
   * Get all BOM statuses
   * GET /api/v1/assets/bom-statuses
   * @returns {Promise<BOMStatus[]>}
   */
  async getBOMStatuses(): Promise<BOMStatus[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting BOM statuses...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'bom-statuses', apiVersion);

        const data = await handleApiCall<BOMStatus[]>(() =>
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
   * Change BOM status
   * PATCH /api/v1/assets/boms/{id}/status/{newStatusId}
   * @param {string} id - BOM ID (Guid)
   * @param {number} newStatusId - New status ID (int32)
   * @returns {Promise<ChangeBOMStatusResponse>}
   */
  async changeBOMStatus(id: string, newStatusId: number): Promise<ChangeBOMStatusResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Changing BOM status...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = `${createMultiOptionAPIString(environmentPassing, 'assets', 'boms', apiVersion)}/${id}/status/${newStatusId}`;

        const data = await handleApiCall<ChangeBOMStatusResponse>(() =>
          axios.patch(apiURL, {}, {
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

export const bomApi = new BOMApi();


