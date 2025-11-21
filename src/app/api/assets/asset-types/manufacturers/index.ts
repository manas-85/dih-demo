import { createMultiOptionAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiCall, handleApiError } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import {
  Manufacturer,
  CreateManufacturerRequest,
  CreateManufacturerResponse,
} from '@/types/manufacturer-management';

class ManufacturersApi {
  /**
   * Get all manufacturers
   * GET /api/v1/assets/manufacturers
   * @param {boolean} includeInactive - Include inactive manufacturers (default: false)
   * @returns {Promise<Manufacturer[]>}
   */
  async getAllManufacturers(includeInactive: boolean = false): Promise<Manufacturer[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting all manufacturers...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(
          environmentPassing,
          'assets',
          'manufacturers',
          apiVersion,
          'GET',
          [{ Key: 'includeInactive', Value: includeInactive }]
        );

        const data = await handleApiCall<Manufacturer[]>(() =>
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
   * Create manufacturer
   * POST /api/v1/assets/manufacturers
   * @param {CreateManufacturerRequest} request
   * @returns {Promise<CreateManufacturerResponse>}
   */
  async createManufacturer(request: CreateManufacturerRequest): Promise<CreateManufacturerResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating manufacturer...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'assets', 'manufacturers', apiVersion);

        const data = await handleApiCall<CreateManufacturerResponse>(() =>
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
}

export const manufacturersApi = new ManufacturersApi();

