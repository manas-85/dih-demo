import { createMultiOptionAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import {
  LocationType,
  CreateLocationTypeRequest,
  CreateLocationTypeResponse,
  UpdateLocationTypeRequest,
  AddCategoryRequest,
  AddCategoryResponse,
  UpdateCategoryRequest,
} from '@/types/location-types';

class LocationsApi {
  /**
   * Get all location types
   * GET /api/v1/locations/types
   * @returns {Promise<LocationType[]>}
   */
  async getAllLocationTypes(): Promise<LocationType[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting all location types...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', 'types', apiVersion);

        const data = await handleApiCall<LocationType[]>(() =>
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
   * Create a new location type
   * POST /api/v1/locations/types
   * @param {CreateLocationTypeRequest} request
   * @returns {Promise<CreateLocationTypeResponse>}
   */
  async createLocationType(request: CreateLocationTypeRequest): Promise<CreateLocationTypeResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating location type...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', 'types', apiVersion);

        const data = await handleApiCall<CreateLocationTypeResponse>(() =>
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
   * Update an existing location type
   * PUT /api/v1/locations/types/{id}
   * @param {string} id
   * @param {UpdateLocationTypeRequest} request
   * @returns {Promise<void>}
   */
  async updateLocationType(id: string, request: UpdateLocationTypeRequest): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating location type...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/${id}`, apiVersion);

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
   * Get location type by ID
   * GET /api/v1/locations/types/{id}
   * @param {string} id
   * @returns {Promise<LocationType>}
   */
  async getLocationTypeById(id: string): Promise<LocationType> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting location type by ID...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/${id}`, apiVersion);

        const data = await handleApiCall<LocationType>(() =>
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
   * Delete a location type
   * DELETE /api/v1/locations/types/{id}
   * @param {string} id
   * @returns {Promise<void>}
   */
  async deleteLocationType(id: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting location type...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/${id}`, apiVersion);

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
   * Add a category to a location type
   * POST /api/v1/locations/types/{id}/categories
   * @param {string} locationTypeId
   * @param {AddCategoryRequest} request
   * @returns {Promise<AddCategoryResponse>}
   */
  async addCategoryToLocationType(locationTypeId: string, request: AddCategoryRequest): Promise<AddCategoryResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Adding category to location type...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/${locationTypeId}/categories`, apiVersion);

        const data = await handleApiCall<AddCategoryResponse>(() =>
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
   * Update a location category
   * PUT /api/v1/locations/types/categories/{categoryId}
   * @param {string} categoryId
   * @param {UpdateCategoryRequest} request
   * @returns {Promise<void>}
   */
  async updateLocationCategory(categoryId: string, request: UpdateCategoryRequest): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating location category...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/categories/${categoryId}`, apiVersion);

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
   * Delete a location category
   * DELETE /api/v1/locations/types/categories/{categoryId}
   * @param {string} categoryId
   * @returns {Promise<void>}
   */
  async deleteLocationCategory(categoryId: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting location category...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/categories/${categoryId}`, apiVersion);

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

export const locationsApi = new LocationsApi();
