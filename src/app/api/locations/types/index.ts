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
  UpdateCategoryRequest, LocationTypeCategory, CategoryConfigurationDTO,
} from '@/types/location-types';

class LocationTypeApi {


  /**
   * 
   * @param locationTypeId
   */
  async getCategoryForLocationType(locationTypeId: string): Promise<LocationTypeCategory[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Adding category to location type...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/${locationTypeId}/categories`, apiVersion);

        const data = await handleApiCall<LocationTypeCategory[]>(() =>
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
  
  
  async FetchCategoryConfigurationData(categoryId:string):Promise<CategoryConfigurationDTO>
  {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting location category...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        let apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/categories/${categoryId}/configuration`, apiVersion);

        let data= await handleApiCall<CategoryConfigurationDTO>(() =>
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
}




export const LocationTypeAPI = new LocationTypeApi();
