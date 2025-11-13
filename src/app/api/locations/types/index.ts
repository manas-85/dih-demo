import { createMultiOptionAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import {
  AddCategoryRequest,
  AddCategoryResponse,
  UpdateCategoryRequest,
  LocationTypeCategory,
  CategoryConfigurationDTO,
  DataTypesConfigurationDTO,
  Section,
  DataConfigurationDraftResponse,
  ConfigurationPublishResponseDTO,
  LocationCategoryCreationResponseDTO,
  PublishDraftRequest,
  PublishDraftResponse,
} from '@/types/location-types';
import { StringValueToken } from 'html2canvas/dist/types/css/syntax/tokenizer';
import { DropdownSelection, MediaFile, FilterOperator, FilterOption } from '@/types/common';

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
   *
   * @param locationTypeId
   */
  async fetchAllDataTypes(): Promise<DataTypesConfigurationDTO[]> {
    return new Promise(async (resolve, reject) => {
      try {
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `data-types`, apiVersion);

        const data = await handleApiCall<DataTypesConfigurationDTO[]>(() =>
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
   *
   * @param locationTypeId
   * @param categoryId
   * @param request
   */
  async createConfigurationDraft(locationTypeId?: string, categoryId?: string, request?: Section[]): Promise<DataConfigurationDraftResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const dataRequest = {
          jsonData: { sections: request },
        };

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/categories/${categoryId}/drafts`, apiVersion);

        const data = await handleApiCall<DataConfigurationDraftResponse>(() =>
          axios.post(apiURL, dataRequest, {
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
   *
   * @param draftId
   * @param categoryId
   * @param request
   */
  async updateConfigurationDraft(draftId: string, categoryId?: string, request?: Section[]): Promise<DataConfigurationDraftResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const dataRequest = {
          jsonData: { sections: request },
        };

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/drafts/${draftId}`, apiVersion);

        const data = await handleApiCall<DataConfigurationDraftResponse>(() =>
          axios.patch(apiURL, dataRequest, {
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
   *
   * @param draftId
   * @param categoryId
   * @param request
   */
  async publishConfigurationDraft(draftId: string): Promise<ConfigurationPublishResponseDTO> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Entering in publish Configuration Draft');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const request = {
          draftId: draftId,
        };

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/drafts/publish`, apiVersion);

        const data = await handleApiCall<ConfigurationPublishResponseDTO>(() =>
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
   * Update draft with comprehensive configuration
   * PUT /api/v1/location-categories/{categoryId}/drafts/{draftId}
   * @param {string} categoryId - The location category ID
   * @param {string} draftId - The draft ID to update
   * @param {PublishDraftRequest} request - The draft configuration with sections and standalone fields
   * @returns {Promise<DataConfigurationDraftResponse>}
   */
  async updateDraftWithConfiguration(categoryId: string, draftId: string, request: PublishDraftRequest): Promise<DataConfigurationDraftResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating draft with configuration...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'location-categories', `${categoryId}/drafts/${draftId}`, apiVersion);

        const data = await handleApiCall<DataConfigurationDraftResponse>(() =>
          axios.put(apiURL, request, {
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
   * Publish draft with comprehensive configuration
   * POST /api/v1/location-categories/{categoryId}/drafts/{draftId}/publish
   * @param {string} categoryId - The location category ID
   * @param {string} draftId - The draft ID to publish
   * @param {PublishDraftRequest} request - The draft configuration with sections and standalone fields
   * @returns {Promise<PublishDraftResponse>}
   */
  async publishDraftWithConfiguration(categoryId: string, draftId: string, request: PublishDraftRequest): Promise<PublishDraftResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Publishing draft with configuration...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'location-categories', `${categoryId}/drafts/${draftId}/publish`, apiVersion);

        const data = await handleApiCall<PublishDraftResponse>(() =>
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
  async updateLocationCategory(categoryId: string, request: UpdateCategoryRequest): Promise<LocationCategoryCreationResponseDTO> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating location category...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/categories/${categoryId}`, apiVersion);

        let response = await handleApiCall<LocationCategoryCreationResponseDTO>(() =>
          axios.put(apiURL, request, {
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

  /**
   *
   * @param id - The ID of the location to update`
   * @param request
   * @returns
   */
  // async UpdateLocationDetails(id: string, request: UpdateLocationRequestDTO): Promise<void> {
  //   return new Promise(async (resolve, reject) => {
  //     try {
  //       const environmentPassing = env.api().baseUrl;
  //       const environmentTimeout = env.config().timeout;
  //       const apiVersion = env.config().apiVersion;
  //
  //       ///api/v1/locations/{id}
  //       let apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${id}`, apiVersion);
  //
  //       let data = await handleApiCall<any>(() =>
  //         axios.put(apiURL, request, {
  //           timeout: parseInt(environmentTimeout),
  //           headers: getHeaders(),
  //         })
  //       );
  //
  //       resolve(data);
  //     }

  //     catch (error) {
  //       reject(handleApiError(error));
  //     }
  //   });
  // }
  /**
   *
   * @param categoryId
   * @constructor
   */
  async FetchCategoryConfigurationData(categoryId: string, isPublished?: boolean): Promise<CategoryConfigurationDTO> {
    return new Promise(async (resolve, reject) => {
      try {
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;
        let apiURL: string;
        if (isPublished) {
          apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/categories/${categoryId}/configuration/published`, apiVersion);
        } else {
          apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/categories/${categoryId}/configuration`, apiVersion);
        }

        let data = await handleApiCall<CategoryConfigurationDTO>(() =>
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
   * Add a new dropdown option to a field
   * POST /api/v1/locations/types/fields/{fieldId}/dropdown-options
   * @param {string} fieldId
   * @param {string} value
   * @param {number} sortOrder
   * @returns {Promise<DropdownSelection>}
   */
  async addDropdownOption(fieldId: string, value: string, sortOrder: number): Promise<DropdownSelection> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Adding dropdown option...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/fields/${fieldId}/dropdown-options`, apiVersion);

        const request = {
          value,
          sortOrder,
        };

        const data = await handleApiCall<DropdownSelection>(() =>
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
   * Update a dropdown option
   * PUT /api/v1/locations/types/fields/{fieldId}/dropdown-options/{optionId}
   * @param {string} fieldId
   * @param {string} optionId
   * @param {string} value
   * @returns {Promise<DropdownSelection>}
   */
  async updateDropdownOption(fieldId: string, optionId: string, value: string): Promise<DropdownSelection> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating dropdown option...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/fields/${fieldId}/dropdown-options/${optionId}`, apiVersion);

        const request = {
          value,
        };

        const data = await handleApiCall<DropdownSelection>(() =>
          axios.put(apiURL, request, {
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
   * Delete a dropdown option
   * DELETE /api/v1/locations/types/fields/{fieldId}/dropdown-options/{optionId}
   * @param {string} fieldId
   * @param {string} optionId
   * @returns {Promise<void>}
   */
  async deleteDropdownOption(fieldId: string, optionId: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting dropdown option...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/fields/${fieldId}/dropdown-options/${optionId}`, apiVersion);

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
   * Reorder dropdown options
   * PUT /api/v1/locations/types/fields/{fieldId}/dropdown-options/reorder
   * @param {string} fieldId
   * @param {Array<{id: string, sortOrder: number}>} options
   * @returns {Promise<DropdownSelection[]>}
   */
  async reorderDropdownOptions(fieldId: string, options: Array<{ id: string; sortOrder: number }>): Promise<DropdownSelection[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Reordering dropdown options...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/fields/${fieldId}/dropdown-options/reorder`, apiVersion);

        const request = {
          options,
        };

        const data = await handleApiCall<DropdownSelection[]>(() =>
          axios.put(apiURL, request, {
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
